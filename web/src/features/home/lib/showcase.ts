import type { QuotaDataItem } from '@/features/dashboard/types'
import { EXCLUDED_GROUPS } from '@/features/pricing/constants'
import {
  getGroupCategory,
  getGroupsForModels,
} from '@/features/pricing/lib/model-category'
import type { PricingModel } from '@/features/pricing/types'
import dayjs from '@/lib/dayjs'

// All activity in the public preview is simulated, even for signed-in visitors.
export const demoModels = [
  {
    name: 'gpt-6.1-terra',
    icon: 'OpenAI',
    input: 7570,
    output: 330,
    cost: 0.0922,
  },
  {
    name: 'claude-opus-5-5',
    icon: 'Claude.Color',
    input: 4208,
    output: 988,
    cost: 0.0915,
  },
  {
    name: 'gemini-4-neon',
    icon: 'Gemini.Color',
    input: 1332,
    output: 2072,
    cost: 0.0351,
  },
  {
    name: 'deepseek-v4-pro',
    icon: 'DeepSeek.Color',
    input: 4694,
    output: 1414,
    cost: 0.0163,
  },
]

const hourly = [
  31, 22, 17, 12, 15, 19, 25, 38, 55, 69, 92, 74, 58, 76, 91, 104, 83, 70, 49,
  62, 76, 86, 61, 44,
]
const daily = [72, 95, 110, 83, 93, 125, 114]

export function buildDemoUsage(period: 'hour' | 'day', quotaPerUnit: number) {
  const volumes = period === 'hour' ? hourly : daily
  const end = dayjs().startOf(period)
  const totals = demoModels.map(() => 0)
  const data: QuotaDataItem[] = []
  volumes.forEach((volume, index) => {
    const timestamp = end.subtract(volumes.length - index - 1, period).unix()
    demoModels.forEach((model, i) => {
      const weight = 1 + 0.35 * Math.cos((index + 1) * (i + 1) * 0.73)
      const count = Math.round(
        (volume * weight * (period === 'hour' ? 1 : 14) * (i + 2)) / 2
      )
      const tokens = count * (model.input + model.output)
      const quota = Math.round(model.cost * count * quotaPerUnit)
      totals[i] += quota
      data.push({
        model_name: model.name,
        created_at: timestamp,
        count,
        quota,
        token_used: tokens,
        cache_read_tokens: Math.round(tokens * 0.36),
        cache_creation_tokens: Math.round(tokens * 0.048),
      })
    })
  })
  const ranking: [string, number][] = demoModels.map((model, i) => [
    model.name,
    totals[i],
  ])
  ranking.sort((a, b) => b[1] - a[1])
  return { data, ranking, total: totals.reduce((a, b) => a + b, 0) }
}

const priority = ['anthropic', 'openai', 'google', 'deepseek']

export function getFeaturedProviders(
  models: PricingModel[],
  ratios: Record<string, number>,
  recommended: string[] = []
) {
  const byVendor = new Map<string, PricingModel[]>()
  for (const model of models) {
    const name = model.vendor_name?.trim()
    if (
      !name ||
      !model.enable_groups?.some((group) => !EXCLUDED_GROUPS.includes(group))
    ) {
      continue
    }
    const items = byVendor.get(name) ?? []
    items.push(model)
    byVendor.set(name, items)
  }
  return [...byVendor]
    .flatMap(([name, items]) => {
      const groups = getGroupsForModels(items).filter(
        (group) =>
          getGroupCategory(group) === 'text' &&
          Number.isFinite(ratios[group]) &&
          ratios[group] >= 0
      )
      const group = groups.sort((a, b) => ratios[a] - ratios[b])[0]
      if (!group) return []
      const rank = priority.indexOf(name.toLowerCase())
      return [
        {
          name,
          icon: items[0].vendor_icon,
          ratio: ratios[group],
          rank: rank < 0 ? priority.length : rank,
          items,
        },
      ]
    })
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 4)
    .map(({ name, icon, ratio, items }) => {
      const available = new Map(items.map((model) => [model.model_name, model]))
      const featured: PricingModel[] = []
      for (const id of recommended) {
        const model = available.get(id)
        if (!model) continue
        featured.push(model)
        available.delete(id)
        if (featured.length === 2) break
      }

      const remaining = [...available.values()]
      while (featured.length < 2 && remaining.length > 0) {
        const index = Math.floor(Math.random() * remaining.length)
        featured.push(...remaining.splice(index, 1))
      }
      return {
        name,
        icon,
        ratio,
        models: featured,
        remaining: remaining.length,
      }
    })
}
