/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { compileBillingExpression } from '@/features/pricing/lib/billing-expression/parser'
import { evaluateBillingExpression } from '@/features/pricing/lib/billing-expression/runtime'
import { BILLING_VARIABLES } from '@/features/pricing/lib/billing-expression/types'
import { calculateTokenPrice } from '@/features/pricing/lib/price'
import type { PricingModel } from '@/features/pricing/types'

export type UsagePreviewRow = {
  model: string
  group: string
  requests: number
  inputTokens: number
  outputTokens: number
  tokens: number
  costUSD: number
}

// These are simulated workloads, never account activity. Prices come from the catalog.
const defaultWorkloads = [
  { requests: 28, tokens: 152_000 },
  { requests: 19, tokens: 284_000 },
  { requests: 18, tokens: 758_000 },
]
const preferred = ['gpt-5.6-sol', 'claude-opus-4-8', 'gpt-5.6-terra']

export function buildUsagePreview(
  models: PricingModel[],
  ratios: Record<string, number>,
  workloads: {
    requests: number
    tokens: number
    inputTokens?: number
  }[] = defaultWorkloads
) {
  const candidates = [...models].sort((a, b) => {
    const left = preferred.indexOf(a.model_name)
    const right = preferred.indexOf(b.model_name)
    return (
      (left < 0 ? preferred.length : left) -
        (right < 0 ? preferred.length : right) ||
      a.model_name.localeCompare(b.model_name)
    )
  })
  const rows: UsagePreviewRow[] = []
  const seen = new Set<string>()
  for (const model of candidates) {
    if (rows.length === workloads.length) break
    // Only ordinary text calls have a complete workload here, not media/task/plugin calls.
    if (
      seen.has(model.model_name) ||
      model.quota_type !== 0 ||
      model.ordinary_pricing === false ||
      model.billing_usage_schema ||
      /image|video|audio|tts|whisper|embedding|rerank/i.test(model.model_name)
    ) {
      continue
    }
    const group = model.enable_groups.find(
      (name) => Number.isFinite(ratios[name]) && ratios[name] >= 0
    )
    if (!group) continue
    const ratio = ratios[group]
    const workload = workloads[rows.length]
    const inputTokens =
      workload.inputTokens ?? Math.round(workload.tokens * 0.8)
    const outputTokens = workload.tokens - inputTokens
    let costUSD = 0
    if (model.billing_mode === 'tiered_expr') {
      const compiled = compileBillingExpression(model.billing_expr || '')
      if (
        compiled.status !== 'ready' ||
        compiled.functions.has('fixed') ||
        compiled.functions.has('u')
      ) {
        continue
      }
      let valid = true
      // Evaluate each request separately, so aggregate tokens never trigger the wrong context tier.
      for (let i = 0; i < workload.requests; i++) {
        const input =
          Math.floor(inputTokens / workload.requests) +
          Number(i < inputTokens % workload.requests)
        const output =
          Math.floor(outputTokens / workload.requests) +
          Number(i < outputTokens % workload.requests)
        const tokens = Object.fromEntries(
          BILLING_VARIABLES.map((key) => [key, 0])
        )
        Object.assign(tokens, { p: input, c: output, len: input })
        const evaluated = evaluateBillingExpression(compiled, { tokens })
        if (
          evaluated.status !== 'success' ||
          evaluated.billingUnit !== 'token'
        ) {
          valid = false
          break
        }
        costUSD += (evaluated.cost * ratio) / 1_000_000
      }
      if (!valid) continue
    } else {
      if (model.billing_mode && model.billing_mode !== 'ratio') continue
      if (
        !Number.isFinite(model.model_ratio) ||
        model.model_ratio < 0 ||
        !Number.isFinite(model.completion_ratio) ||
        model.completion_ratio < 0
      ) {
        continue
      }
      costUSD =
        (inputTokens * calculateTokenPrice(model, 'input', ratio) +
          outputTokens * calculateTokenPrice(model, 'output', ratio)) /
        1_000_000
    }
    if (!Number.isFinite(costUSD) || costUSD < 0) continue
    seen.add(model.model_name)
    rows.push({
      model: model.model_name,
      group,
      requests: workload.requests,
      inputTokens,
      outputTokens,
      tokens: workload.tokens,
      costUSD,
    })
  }
  return {
    rows,
    requests: rows.reduce((sum, row) => sum + row.requests, 0),
    tokens: rows.reduce((sum, row) => sum + row.tokens, 0),
    costUSD: rows.reduce((sum, row) => sum + row.costUSD, 0),
  }
}
