import { SORT_OPTIONS } from '@/features/pricing/constants'
import { sortModels } from '@/features/pricing/lib/filters'
import type { ModelOrder, PricingModel } from '@/features/pricing/types'

export function selectHomepageModels(
  models: PricingModel[],
  modelOrder?: ModelOrder
): PricingModel[] {
  return sortModels(models, SORT_OPTIONS.RECOMMENDED, modelOrder)
    .filter((model) => model.enable_groups?.length > 0)
    .slice(0, 8)
}
