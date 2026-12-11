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
import { describe, expect, it } from 'vitest'

import { parseDailyUsdCnyRate } from '../lib/daily-exchange-rate'
import {
  getMarketplaceDiscountInZhe,
  getMarketplaceContextLengthThresholds,
  getMarketplacePriceAmounts,
  getMarketplacePriceValues,
  getMarketplacePricingRows,
  getMarketplaceSavingsPercent,
  supportsMarketplaceContextTierSwitch,
} from '../lib/marketplace-prices'
import {
  getGroupCategory,
  getGroupsForModels,
  modelMatchesCategory,
} from '../lib/model-category'
import type { PricingModel } from '../types'

function model(enable_groups: string[]): PricingModel {
  return {
    id: 1,
    model_name: 'sample',
    quota_type: 0,
    model_ratio: 2,
    completion_ratio: 3,
    enable_groups,
  }
}

describe('model plaza categories', () => {
  it('classifies groups by image and video names, with other groups as text', () => {
    expect(getGroupCategory('图片模型')).toBe('image')
    expect(getGroupCategory('image-generation')).toBe('image')
    expect(getGroupCategory('视频专用')).toBe('video')
    expect(getGroupCategory('video-fast')).toBe('video')
    expect(getGroupCategory('Claude Plus')).toBe('text')
  })

  it('classifies models by their available groups in each category', () => {
    expect(modelMatchesCategory(model(['default']), 'text')).toBe(true)
    expect(
      modelMatchesCategory(model(['default', 'image-generation']), 'text')
    ).toBe(true)
    expect(modelMatchesCategory(model(['image-generation']), 'text')).toBe(
      false
    )
    expect(modelMatchesCategory(model(['image-generation']), 'image')).toBe(
      true
    )
    expect(modelMatchesCategory(model(['视频专用']), 'video')).toBe(true)
  })

  it('collects groups from the selected vendor models', () => {
    expect(
      getGroupsForModels([model(['default', 'priority']), model(['priority'])])
    ).toEqual(['default', 'priority'])
  })
})

describe('model plaza price calculations', () => {
  it('calculates group and benchmark prices in local and CNY reference units', () => {
    const amounts = getMarketplacePriceAmounts(4, 1, 1, 7)
    expect(amounts.groupPrice).toBeCloseTo(4 / 7, 12)
    expect(amounts.benchmarkPrice).toBe(4)
    expect(amounts.savingsPercent).toBeCloseTo(85.7142857143, 8)
  })

  it('includes the group multiplier and recharge rate in savings', () => {
    expect(getMarketplaceSavingsPercent(2, 1, 7)).toBeCloseTo(71.4286, 4)
    expect(getMarketplaceSavingsPercent(1, 2, 7)).toBeCloseTo(71.4286, 4)
  })

  it('uses the configured exchange rate for the displayed group discount', () => {
    const discountAt73 = getMarketplaceDiscountInZhe(1.65, 1, 7.3)
    const discountAt7 = getMarketplaceDiscountInZhe(1.65, 1, 7)

    expect(discountAt73).toBeCloseTo((1.65 / 7.3) * 10, 12)
    expect(discountAt7).toBeCloseTo((1.65 / 7) * 10, 12)
    expect(discountAt73).toBeCloseTo(
      (100 - getMarketplaceSavingsPercent(1.65, 1, 7.3)) / 10,
      12
    )
  })

  it('always formats the model base-price reference in US dollars', () => {
    const prices = getMarketplacePriceValues(model(['default']), 1, 1, 7.3)
    expect(prices.inputPrice?.benchmarkPrice).toBe('$4')
  })

  it('selects the matching context-length price tier for one table row', () => {
    const contextPricedModel = model(['default'])
    contextPricedModel.billing_mode = 'tiered_expr'
    contextPricedModel.billing_expr =
      'len <= 272000 ? tier("0_272k", p * 0.96 + c * 4.8 + cr * 0.048 + cc * 1.2 + cc12h * 2.4) : tier("272k_plus", p * 1.92 + c * 7.2 + cr * 0.096 + cc * 2.4 + cc12h * 4.8)'

    const thresholds = getMarketplaceContextLengthThresholds(contextPricedModel)
    const shortRows = getMarketplacePricingRows(
      contextPricedModel,
      2,
      1.5,
      7,
      'short'
    )
    const longRows = getMarketplacePricingRows(
      contextPricedModel,
      2,
      1.5,
      7,
      'long'
    )

    expect(thresholds).toEqual([272_000])
    expect(shortRows).toHaveLength(1)
    expect(longRows).toHaveLength(1)
    expect(shortRows[0].isContextPricing).toBe(true)
    expect(shortRows[0].periodKind).toBe('all')
    expect(shortRows[0].prices.inputPrice?.benchmarkPrice).toBe('$0.96')
    expect(longRows[0].prices.inputPrice?.benchmarkPrice).toBe('$1.92')
    expect(shortRows[0].prices.inputPrice?.groupPrice).not.toBe(
      longRows[0].prices.inputPrice?.groupPrice
    )
    expect(shortRows[0].prices.cacheCreate12hPrice?.benchmarkPrice).toBe('$2.4')
    expect(longRows[0].prices.cacheCreate12hPrice?.benchmarkPrice).toBe('$4.8')
  })

  it('includes SpaceXSI models with context pricing in the context switch', () => {
    const contextPricedModel = model(['default'])
    contextPricedModel.vendor_name = 'SpaceXSI'
    contextPricedModel.billing_mode = 'tiered_expr'
    contextPricedModel.billing_expr =
      'len <= 272000 ? tier("0_272k", p * 0.96 + c * 4.8) : tier("272k_plus", p * 1.92 + c * 7.2)'

    const modelWithoutContextPricing = model(['default'])
    modelWithoutContextPricing.vendor_name = 'SpaceXSI'

    const unrelatedVendorModel = { ...contextPricedModel, vendor_name: 'Other' }

    expect(supportsMarketplaceContextTierSwitch(contextPricedModel)).toBe(true)
    expect(
      supportsMarketplaceContextTierSwitch(modelWithoutContextPricing)
    ).toBe(false)
    expect(supportsMarketplaceContextTierSwitch(unrelatedVendorModel)).toBe(
      false
    )
  })

  it('parses the dated USD/CNY reference rate and rejects invalid values', () => {
    expect(
      parseDailyUsdCnyRate([
        { base: 'USD', quote: 'CNY', date: '2026-12-09', rate: 6.6744 },
      ])
    ).toEqual({ date: '2026-12-09', rate: 6.6744 })
    expect(() =>
      parseDailyUsdCnyRate([
        { base: 'USD', quote: 'CNY', date: '2026-12-09', rate: Number.NaN },
      ])
    ).toThrow('Invalid USD/CNY rate response')
  })
})
