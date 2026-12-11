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
import { formatBillingCurrencyFromUSD } from '@/lib/currency'

import { QUOTA_TYPE_VALUES } from '../constants'
import type { PricingModel } from '../types'
import type { ParsedTier, TierCondition } from './billing-expr'
import { getTierCachePricingMode } from './cache-pricing'
import {
  getDynamicPriceEntries,
  getDynamicPricingSummary,
  getDynamicPricingTiers,
} from './dynamic-price'
import { calculateTokenPrice } from './price'

export const DEFAULT_USD_EXCHANGE_RATE = 7

export type MarketplaceContextTier = 'short' | 'long' | 'all'

export type MarketplacePriceField =
  | 'inputPrice'
  | 'outputPrice'
  | 'cacheCreatePrice'
  | 'cacheCreate1hPrice'
  | 'cacheCreate12hPrice'
  | 'cacheReadPrice'

export type MarketplacePriceValue = {
  field: MarketplacePriceField
  groupPrice: string
  benchmarkPrice: string
}

export type MarketplacePricingRow = {
  periodLabel?: string
  periodCondition?: string
  periodKind?: 'peak' | 'off_peak' | 'all' | 'other'
  periodMultiplier?: number
  isTimePricing?: boolean
  isContextPricing?: boolean
  contextConditions?: TierCondition[]
  prices: Partial<Record<MarketplacePriceField, MarketplacePriceValue>>
}

const MARKETPLACE_PRICE_FIELDS = new Set<MarketplacePriceField>([
  'inputPrice',
  'outputPrice',
  'cacheCreatePrice',
  'cacheCreate1hPrice',
  'cacheCreate12hPrice',
  'cacheReadPrice',
])

const PERIOD_MULTIPLIER_FIELDS: MarketplacePriceField[] = [
  'inputPrice',
  'outputPrice',
  'cacheReadPrice',
  'cacheCreatePrice',
  'cacheCreate1hPrice',
  'cacheCreate12hPrice',
]

function getMarketplacePeriodKind(
  label: string | undefined
): MarketplacePricingRow['periodKind'] {
  const normalized = label?.trim().toLowerCase().replaceAll('-', '_')
  if (normalized === 'peak' || normalized === 'high_peak') return 'peak'
  if (
    normalized === 'off_peak' ||
    normalized === 'offpeak' ||
    normalized === 'idle'
  ) {
    return 'off_peak'
  }
  return label ? 'other' : 'all'
}

function getTierPrice(tier: ParsedTier, field: MarketplacePriceField) {
  const value = tier[field]
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : undefined
}

export function getMarketplacePriceAmounts(
  basePriceUSD: number,
  groupRatio: number,
  priceRate: number,
  usdExchangeRate = DEFAULT_USD_EXCHANGE_RATE
) {
  const exchangeRate = Math.max(usdExchangeRate, 0.001)
  const groupPrice = (basePriceUSD * groupRatio * priceRate) / exchangeRate
  const benchmarkPrice = basePriceUSD
  return {
    groupPrice,
    benchmarkPrice,
    savingsPercent:
      benchmarkPrice === 0
        ? 0
        : (1 - (groupRatio * priceRate) / exchangeRate) * 100,
  }
}

export function getMarketplaceDiscountInZhe(
  groupRatio: number,
  priceRate: number,
  usdExchangeRate = DEFAULT_USD_EXCHANGE_RATE
): number {
  const { groupPrice } = getMarketplacePriceAmounts(
    1,
    groupRatio,
    priceRate,
    usdExchangeRate
  )
  return groupPrice * 10
}

function getBasePrices(
  model: PricingModel
): Partial<Record<MarketplacePriceField, number>> {
  if (model.quota_type !== QUOTA_TYPE_VALUES.TOKEN) return {}

  const dynamic = getDynamicPricingSummary(model, {
    tokenUnit: 'M',
    groupRatioMultiplier: 1,
    showCurrencySymbol: false,
  })

  if (dynamic) {
    if (dynamic.isSpecialExpression || dynamic.isTaskUsage) return {}
    const values: Partial<Record<MarketplacePriceField, number>> = {}
    for (const entry of dynamic.entries) {
      if (
        entry.unit === 'token' &&
        MARKETPLACE_PRICE_FIELDS.has(entry.field as MarketplacePriceField) &&
        values[entry.field as MarketplacePriceField] === undefined
      ) {
        values[entry.field as MarketplacePriceField] = entry.value
      }
    }
    return values
  }

  return {
    inputPrice: calculateTokenPrice(model, 'input', 1),
    outputPrice: calculateTokenPrice(model, 'output', 1),
    cacheCreatePrice: calculateTokenPrice(model, 'create_cache', 1),
    cacheReadPrice: calculateTokenPrice(model, 'cache', 1),
  }
}

function toMarketplacePriceValue(
  field: MarketplacePriceField,
  basePrice: number,
  groupRatio: number,
  priceRate: number,
  usdExchangeRate: number
): MarketplacePriceValue {
  const { groupPrice, benchmarkPrice } = getMarketplacePriceAmounts(
    basePrice,
    groupRatio,
    priceRate,
    usdExchangeRate
  )
  return {
    field,
    groupPrice: formatAmount(groupPrice),
    benchmarkPrice: formatUsdAmount(benchmarkPrice),
  }
}

function toMarketplacePriceValues(
  basePrices: Partial<Record<MarketplacePriceField, number>>,
  groupRatio: number,
  priceRate: number,
  usdExchangeRate: number
): Partial<Record<MarketplacePriceField, MarketplacePriceValue>> {
  const values: Partial<Record<MarketplacePriceField, MarketplacePriceValue>> =
    {}

  for (const [field, basePrice] of Object.entries(basePrices) as [
    MarketplacePriceField,
    number | undefined,
  ][]) {
    if (basePrice === undefined || !Number.isFinite(basePrice)) continue
    values[field] = toMarketplacePriceValue(
      field,
      basePrice,
      groupRatio,
      priceRate,
      usdExchangeRate
    )
  }
  return values
}

function formatAmount(amountUSD: number): string {
  return formatBillingCurrencyFromUSD(amountUSD, {
    digitsLarge: 4,
    digitsSmall: 6,
    abbreviate: false,
  })
}

function formatUsdAmount(amountUSD: number): string {
  const maximumFractionDigits = Math.abs(amountUSD) >= 1 ? 4 : 6
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(amountUSD)
}

export function getMarketplacePriceValues(
  model: PricingModel,
  groupRatio: number,
  priceRate: number,
  usdExchangeRate: number
): Partial<Record<MarketplacePriceField, MarketplacePriceValue>> {
  return toMarketplacePriceValues(
    getBasePrices(model),
    groupRatio,
    priceRate,
    usdExchangeRate
  )
}

export function getMarketplaceContextLengthThresholds(
  model: PricingModel
): number[] {
  if (model.quota_type !== QUOTA_TYPE_VALUES.TOKEN) return []
  const thresholds = new Set<number>()
  for (const tier of getDynamicPricingTiers(model)) {
    if ('unitPrices' in tier) continue
    for (const condition of tier.conditions) {
      if (condition.var === 'len' && Number.isFinite(condition.value)) {
        thresholds.add(condition.value)
      }
    }
  }
  return [...thresholds].sort((a, b) => a - b)
}

export function supportsMarketplaceContextTierSwitch(
  model: PricingModel
): boolean {
  const isOpenAIContextModel = /gpt|chatgpt/i.test(model.model_name)
  const isSpaceXSIContextModel = /spacex\s*si/i.test(model.vendor_name ?? '')
  return (
    (isOpenAIContextModel || isSpaceXSIContextModel) &&
    getMarketplaceContextLengthThresholds(model).length > 0
  )
}

function getTierContextConditions(
  tiers: ParsedTier[],
  tierIndex: number
): TierCondition[] {
  const conditions = tiers[tierIndex].conditions.filter(
    (condition) => condition.var === 'len'
  )
  if (conditions.length > 0) return conditions

  const previousContextCondition = tiers
    .slice(0, tierIndex)
    .reverse()
    .flatMap((tier) =>
      tier.conditions.filter((condition) => condition.var === 'len')
    )
    .at(-1)
  if (!previousContextCondition) return []

  const inverseOperator: Record<TierCondition['op'], TierCondition['op']> = {
    '<': '>=',
    '<=': '>',
    '>': '<=',
    '>=': '<',
  }
  return [
    {
      ...previousContextCondition,
      op: inverseOperator[previousContextCondition.op],
    },
  ]
}

function matchesContextLengthTier(
  conditions: TierCondition[],
  contextLength: number
) {
  if (conditions.length === 0) return false
  return conditions.every((condition) => {
    switch (condition.op) {
      case '<':
        return contextLength < condition.value
      case '<=':
        return contextLength <= condition.value
      case '>':
        return contextLength > condition.value
      case '>=':
        return contextLength >= condition.value
      default:
        return false
    }
  })
}

export function getMarketplacePricingRows(
  model: PricingModel,
  groupRatio: number,
  priceRate: number,
  usdExchangeRate: number,
  contextTier: MarketplaceContextTier = 'all'
): MarketplacePricingRow[] {
  const summary = getDynamicPricingSummary(model, {
    tokenUnit: 'M',
    groupRatioMultiplier: 1,
    showCurrencySymbol: false,
  })

  const tokenTiers =
    model.quota_type === QUOTA_TYPE_VALUES.TOKEN
      ? getDynamicPricingTiers(model).filter(
          (tier): tier is ParsedTier => !('unitPrices' in tier)
        )
      : []
  const hasContextLengthPricing =
    tokenTiers.length > 1 &&
    tokenTiers.some((tier) =>
      tier.conditions.some((condition) => condition.var === 'len')
    )
  const hasTieredPricing = summary?.isTimePricing || hasContextLengthPricing

  if (hasTieredPricing) {
    let tiers = tokenTiers.filter(
      (tier): tier is ParsedTier => tier.billingUnit !== 'request'
    )
    if (
      hasContextLengthPricing &&
      !summary?.isTimePricing &&
      contextTier !== 'all'
    ) {
      const thresholds = getMarketplaceContextLengthThresholds(model)
      const threshold = thresholds.at(-1)
      if (threshold !== undefined) {
        const contextLength =
          contextTier === 'short' ? Math.max(0, threshold - 1) : threshold + 1
        const matchingTiers = tiers.filter((_, tierIndex) =>
          matchesContextLengthTier(
            getTierContextConditions(tiers, tierIndex),
            contextLength
          )
        )
        tiers =
          matchingTiers.length > 0
            ? matchingTiers
            : tiers.filter(
                (tier) =>
                  !tier.conditions.some((condition) => condition.var === 'len')
              )
      }
    }
    const cachePricingMode = getTierCachePricingMode(tiers, model.model_name)
    const offPeakTier = tiers.find(
      (tier) => getMarketplacePeriodKind(tier.label) === 'off_peak'
    )
    const multiplierField =
      tiers.length > 1
        ? PERIOD_MULTIPLIER_FIELDS.find((field) =>
            tiers.every((tier) => getTierPrice(tier, field) !== undefined)
          )
        : undefined
    const multiplierBaseline = multiplierField
      ? (offPeakTier ??
        tiers.reduce((lowest, tier) =>
          (getTierPrice(tier, multiplierField) ?? Number.POSITIVE_INFINITY) <
          (getTierPrice(lowest, multiplierField) ?? Number.POSITIVE_INFINITY)
            ? tier
            : lowest
        ))
      : undefined
    const baselinePrice =
      multiplierField && multiplierBaseline
        ? getTierPrice(multiplierBaseline, multiplierField)
        : undefined
    const rows = tiers.map((tier, tierIndex) => {
      const prices: Partial<Record<MarketplacePriceField, number>> = {}
      for (const entry of getDynamicPriceEntries(tier, {
        tokenUnit: 'M',
        modelName: model.model_name,
        cachePricingMode,
        showCurrencySymbol: false,
      })) {
        const field = entry.field as MarketplacePriceField
        if (
          entry.unit === 'token' &&
          MARKETPLACE_PRICE_FIELDS.has(field) &&
          prices[field] === undefined
        ) {
          prices[field] = entry.value
        }
      }
      const periodKind = summary?.isTimePricing
        ? getMarketplacePeriodKind(tier.label)
        : 'all'
      const periodPrice =
        summary?.isTimePricing && multiplierField && periodKind === 'peak'
          ? getTierPrice(tier, multiplierField)
          : undefined
      return {
        periodLabel: tier.label,
        periodCondition: tier.conditionText,
        periodKind,
        ...(summary?.isTimePricing && periodPrice !== undefined && baselinePrice
          ? { periodMultiplier: periodPrice / baselinePrice }
          : {}),
        ...(summary?.isTimePricing ? { isTimePricing: true } : {}),
        ...(hasContextLengthPricing
          ? {
              isContextPricing: true,
              ...(contextTier === 'all'
                ? {
                    contextConditions: getTierContextConditions(
                      tiers,
                      tierIndex
                    ),
                  }
                : {}),
            }
          : {}),
        prices: toMarketplacePriceValues(
          prices,
          groupRatio,
          priceRate,
          usdExchangeRate
        ),
      }
    })
    if (rows.length > 0) return rows
  }

  return [
    {
      periodKind: 'all',
      prices: getMarketplacePriceValues(
        model,
        groupRatio,
        priceRate,
        usdExchangeRate
      ),
    },
  ]
}

export function getMarketplaceSavingsPercent(
  groupRatio: number,
  priceRate: number,
  usdExchangeRate = DEFAULT_USD_EXCHANGE_RATE
): number {
  return getMarketplacePriceAmounts(1, groupRatio, priceRate, usdExchangeRate)
    .savingsPercent
}
