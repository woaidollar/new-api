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
  | 'requestPrice'
  | 'imagePrice'
  | 'inputPrice'
  | 'outputPrice'
  | 'cacheCreatePrice'
  | 'cacheCreate1hPrice'
  | 'cacheCreate12hPrice'
  | 'cacheReadPrice'

export type MarketplacePriceValue = {
  field: MarketplacePriceField
  shortLabel?: string
  isFree: boolean
  groupPrice: string
  benchmarkPrice: string
}

export type MarketplacePricingRow = {
  periodLabel?: string
  periodCondition?: string
  periodKind?: 'peak' | 'off_peak' | 'all' | 'other'
  periodMultiplier?: number
  isTimePricing?: boolean
  isCurrentPeriod?: boolean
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

export function tierPeriodLabel(
  label: string | undefined,
  t: (key: string) => string
) {
  const kind = getMarketplacePeriodKind(label)
  if (kind === 'peak') return t('Peak period')
  if (kind === 'off_peak') return t('Off-peak period')
  return label || t('All time')
}

// A single badge multiplier is meaningful only when every priced field scales alike.
function getPeriodMultiplier(
  peak: ParsedTier,
  offPeak: ParsedTier
): number | undefined {
  if (peak.billingUnit === 'request' || offPeak.billingUnit === 'request') {
    if (
      peak.imageCount !== offPeak.imageCount ||
      peak.fixedPrice === undefined ||
      !offPeak.fixedPrice
    ) {
      return undefined
    }
    return peak.fixedPrice / offPeak.fixedPrice
  }
  let multiplier: number | undefined
  for (const field of MARKETPLACE_PRICE_FIELDS) {
    const price = peak[field]
    const base = offPeak[field]
    if (price === undefined && base === undefined) continue
    if (typeof price !== 'number' || typeof base !== 'number') return undefined
    if (base === 0 && price === 0) continue
    if (base === 0) return undefined
    multiplier ??= price / base
    if (Math.abs(price / base - multiplier) > 1e-8) return undefined
  }
  return multiplier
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
  if (model.quota_type === QUOTA_TYPE_VALUES.REQUEST) {
    return typeof model.model_price === 'number' && model.model_price >= 0
      ? { requestPrice: model.model_price }
      : {}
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
    isFree: groupPrice === 0,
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
  const rows = getMarketplacePricingRows(
    model,
    groupRatio,
    priceRate,
    usdExchangeRate
  )
  return (rows.find((row) => row.isCurrentPeriod) ?? rows[0]).prices
}

export function formatContextLength(length: number): string {
  if (length >= 1_000_000 && length % 100_000 === 0) {
    return `${length / 1_000_000}M`
  }
  return length % 1_000 === 0 ? `${length / 1_000}K` : String(length)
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
  if (
    !/gpt|chatgpt/i.test(model.model_name) &&
    !/spacex\s*si/i.test(model.vendor_name ?? '')
  ) {
    return false
  }
  // The table switch represents just two complementary length ranges.
  const tiers = getDynamicPricingTiers(model)
  if (
    tiers.length !== 2 ||
    tiers.some((tier) => 'unitPrices' in tier || tier.conditionText)
  ) {
    return false
  }
  const condition = tiers[0].conditions[0]
  return (
    tiers[0].conditions.length === 1 &&
    'var' in condition &&
    condition.var === 'len' &&
    tiers[1].conditions.length === 0 &&
    (condition.op === '<=' || condition.op === '>')
  )
}

export function getTierContextConditions(
  tiers: ParsedTier[],
  tierIndex: number
): TierCondition[] {
  const conditions = tiers[tierIndex].conditions.filter(
    (condition) => condition.var === 'len'
  )
  // Ordered ranges such as <= 8k, <= 32k, fallback inherit a lower bound.
  const previousContextCondition = tiers[tierIndex - 1]?.conditions.at(-1)
  if (previousContextCondition?.var !== 'len' || conditions.length > 1) {
    return conditions
  }

  if (
    conditions.length &&
    conditions[0].op[0] !== previousContextCondition.op[0]
  ) {
    return conditions
  }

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
    ...conditions,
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
  contextTier: MarketplaceContextTier = 'all',
  now?: Date
): MarketplacePricingRow[] {
  const summary = getDynamicPricingSummary(model, {
    tokenUnit: 'M',
    groupRatioMultiplier: 1,
    showCurrencySymbol: false,
    now,
  })
  const tokenTiers =
    summary && !summary.isTaskUsage
      ? summary.tiers.filter(
          (tier): tier is ParsedTier => !('unitPrices' in tier)
        )
      : []
  const hasContextLengthPricing =
    tokenTiers.length > 1 &&
    tokenTiers.some((tier) =>
      tier.conditions.some((condition) => condition.var === 'len')
    )
  if (tokenTiers.length > 0) {
    let tiers = tokenTiers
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
    const rows = tiers.map((tier, tierIndex) => {
      const prices: MarketplacePricingRow['prices'] = {}
      for (const entry of getDynamicPriceEntries(tier, {
        tokenUnit: 'M',
        modelName: model.model_name,
        cachePricingMode,
        showCurrencySymbol: false,
      })) {
        let field = entry.field as MarketplacePriceField
        if (entry.unit === 'request') field = 'requestPrice'
        else if (entry.unit === 'image') field = 'imagePrice'
        else if (
          entry.unit !== 'token' ||
          !MARKETPLACE_PRICE_FIELDS.has(field)
        ) {
          continue
        }

        prices[field] = {
          ...toMarketplacePriceValue(
            field,
            entry.value,
            groupRatio,
            priceRate,
            usdExchangeRate
          ),
          shortLabel: entry.shortLabel,
        }
      }
      const periodKind = summary?.isTimePricing
        ? getMarketplacePeriodKind(tier.label)
        : 'all'
      const multiplier =
        periodKind === 'peak' && offPeakTier
          ? getPeriodMultiplier(tier, offPeakTier)
          : undefined
      return {
        periodLabel: tier.label,
        periodCondition: tier.conditionText,
        periodKind,
        periodMultiplier: multiplier,
        ...(summary?.isTimePricing
          ? {
              isTimePricing: true,
              isCurrentPeriod:
                tier.conditionText === summary.tier?.conditionText,
            }
          : {}),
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
        prices,
      }
    })
    if (rows.length > 0) return rows
  }

  return [
    {
      periodKind: 'all',
      prices: summary
        ? {}
        : toMarketplacePriceValues(
            getBasePrices(model),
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
