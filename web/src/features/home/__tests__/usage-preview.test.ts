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
import { expect, test } from 'vitest'

import type { PricingModel } from '@/features/pricing/types'

import { buildUsagePreview } from '../lib/usage-preview'

const model: PricingModel = {
  id: 1,
  model_name: 'gpt-5.6-sol',
  quota_type: 0,
  model_ratio: 1,
  completion_ratio: 5,
  enable_groups: ['standard'],
}

test('ratio pricing uses input and output rates plus the actual group multiplier', () => {
  const preview = buildUsagePreview([model], { standard: 0.12 })
  expect(preview.rows[0].inputTokens).toBe(121600)
  expect(preview.rows[0].outputTokens).toBe(30400)
  expect(preview.costUSD).toBeCloseTo(
    ((121600 * 2 + 30400 * 10) * 0.12) / 1e6,
    10
  )
  expect(preview.requests).toBe(28)
  expect(preview.tokens).toBe(152000)
})

test('tiered expressions are evaluated per request instead of charging the aggregate at the expensive tier', () => {
  const dynamic = {
    ...model,
    billing_mode: 'tiered_expr',
    billing_expr:
      'len <= 10000 ? tier("small", p * 2 + c * 10) : tier("large", p * 20 + c * 100)',
    model_ratio: 999,
  }
  const preview = buildUsagePreview([dynamic], { standard: 1.65 })
  expect(preview.costUSD).toBeCloseTo(
    ((121600 * 2 + 30400 * 10) * 1.65) / 1e6,
    10
  )
})

test('model prices refresh the preview and all summary amounts equal their rows', () => {
  const models = [
    model,
    { ...model, model_name: 'claude-opus-4-8', model_ratio: 3 },
    { ...model, model_name: 'gpt-5.6-terra', model_ratio: 0.5 },
  ]
  const preview = buildUsagePreview(models, { standard: 2 })
  expect(preview.rows.map((row) => row.model)).toEqual(
    models.map((row) => row.model_name)
  )
  expect(preview.requests).toBe(65)
  expect(preview.tokens).toBe(1194000)
  expect(preview.costUSD).toBeCloseTo(
    preview.rows.reduce((total, row) => total + row.costUSD, 0),
    10
  )
  const updated = buildUsagePreview(models, { standard: 4 })
  expect(updated.costUSD).toBeCloseTo(preview.costUSD * 2, 10)
})

test('free configured groups stay free and missing or invalid prices are not invented', () => {
  expect(buildUsagePreview([model], { standard: 0 }).costUSD).toBe(0)
  expect(buildUsagePreview([model], {}).rows).toHaveLength(0)
  expect(
    buildUsagePreview([{ ...model, model_ratio: Number.NaN }], { standard: 1 })
      .rows
  ).toHaveLength(0)
  expect(buildUsagePreview([], {}).rows).toHaveLength(0)
})

test('unsupported tasks and expressions are skipped and supported catalog models fill the preview', () => {
  const invalid = [
    { ...model, model_name: 'gpt-image-test' },
    { ...model, model_name: 'fixed', quota_type: 1 },
    {
      ...model,
      model_name: 'task',
      billing_usage_schema: { duration: { type: 'number' as const } },
    },
    {
      ...model,
      model_name: 'broken',
      billing_mode: 'tiered_expr',
      billing_expr: 'invalid(',
    },
    {
      ...model,
      model_name: 'request-context',
      billing_mode: 'tiered_expr',
      billing_expr: 'has("premium") ? p * 5 : p * 2',
    },
  ]
  const preview = buildUsagePreview(
    [...invalid, { ...model, model_name: 'available-model' }],
    { standard: 1 }
  )
  expect(preview.rows.map((row) => row.model)).toEqual(['available-model'])
})
