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
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'

import { MarketplacePricingCard } from '../components/marketplace-pricing-card'
import {
  MarketplaceBillingPeriodSwitch,
  MarketplacePricingTable,
} from '../components/marketplace-pricing-table'
import type { PricingModel } from '../types'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const base: PricingModel = {
  id: 1,
  model_name: 'test-model',
  vendor_name: 'OpenAI',
  quota_type: 0,
  model_ratio: 1,
  completion_ratio: 5,
  enable_groups: ['default'],
}
const rates = {
  groupRatio: 0.5,
  priceRate: 1,
  usdExchangeRate: 1,
  selectedGroup: 'default',
}

it('shows separate Claude write durations, preserves free writes and opens the selected model', async () => {
  const user = userEvent.setup()
  const model = {
    ...base,
    model_name: 'claude-test',
    vendor_name: 'Anthropic',
    billing_mode: 'tiered_expr',
    billing_expr:
      'tier("default", p * 5 + c * 25 + cr * 0.5 + cc * 0 + cc1h * 10)',
  }
  const open = vi.fn()
  render(
    <MarketplacePricingCard model={model} {...rates} onModelClick={open} />
  )
  expect(screen.getByText('Cache Write (5m)')).toBeVisible()
  expect(screen.getByText('No charge')).toBeVisible()
  expect(screen.getByText('Cache Write (1h)')).toBeVisible()
  expect(screen.getByText('Official $10')).toBeVisible()
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Price details' }))
  expect(open).toHaveBeenCalledWith('claude-test')
})

it('updates GPT 30-minute and 12-hour write prices together with the selected context', async () => {
  const user = userEvent.setup()
  const model = {
    ...base,
    model_name: 'gpt-6-astra',
    billing_mode: 'tiered_expr',
    billing_expr:
      'len < 272001 ? tier("standard", p * 10 + c * 50 + cc * 12.5 + cc12h * 25) : tier("long", p * 20 + c * 75 + cc * 25 + cc12h * 50)',
  }
  render(
    <MarketplacePricingCard model={model} {...rates} onModelClick={vi.fn()} />
  )
  expect(screen.getByText('Cache Write (30m)')).toBeVisible()
  expect(screen.getByText('Cache Write (12h)')).toBeVisible()
  expect(screen.getByText('Official $12.5')).toBeVisible()
  const selector = screen.getByRole('combobox')
  selector.focus()
  await user.keyboard('{Enter}')
  await screen.findByRole('option', { name: /≥ 272,001/ })
  await user.keyboard('{ArrowDown}{Enter}')
  expect(await screen.findByText('Official $75')).toBeVisible()
  expect(screen.queryByText('Official $12.5')).not.toBeInTheDocument()
  expect(screen.getByText('Official $50')).toBeVisible()
})

it('shows the current Shanghai rate and lets users inspect the other period', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-09-07T10:00:00+08:00'))
  const user = userEvent.setup()
  const model = {
    ...base,
    model_name: 'deepseek-flash',
    vendor_name: 'DeepSeek',
    billing_mode: 'tiered_expr',
    billing_expr:
      'hour("Asia/Shanghai") >= 9 && hour("Asia/Shanghai") < 12 ? tier("peak", p * 3 + c * 9) : tier("off_peak", p * 1.5 + c * 4.5)',
  }
  render(
    <MarketplacePricingCard model={model} {...rates} onModelClick={vi.fn()} />
  )
  expect(screen.getByText('Official $3')).toBeVisible()
  expect(
    screen.getByRole('combobox', { name: /Billing period/ })
  ).toHaveTextContent('Peak period')
  await user.click(screen.getByRole('button', { name: 'Time pricing' }))
  const peak = await screen.findByRole('button', { name: /Peak period/ })
  expect(peak).toHaveTextContent('09:00–12:00')
  expect(peak).toHaveTextContent('Asia/Shanghai')
  expect(peak).toHaveTextContent('×2')
  await user.click(screen.getByRole('button', { name: /Off-peak period/ }))
  expect(screen.getByText('Official $1.5')).toBeVisible()
})

it.each([
  [{ quota_type: 1, model_price: 0.25 }, 'Price per request'],
  [
    {
      billing_mode: 'tiered_expr',
      billing_expr: 'tier("request", fixed(0.25))',
    },
    'Price per request',
  ],
  [
    {
      billing_mode: 'tiered_expr',
      billing_expr: 'image_count * tier("image", fixed(0.25))',
    },
    'Price per image',
  ],
] as const)(
  'keeps the same non-token unit and group price in both views for %o',
  (fields, label) => {
    const model = { ...base, ...fields }
    render(
      <>
        <MarketplacePricingCard
          model={model}
          {...rates}
          onModelClick={vi.fn()}
        />
        <MarketplacePricingTable
          models={[model]}
          {...rates}
          benchmarkUsdExchangeRate={7}
        />
      </>
    )
    for (const view of [
      screen.getByRole('table'),
      screen.getByRole('article'),
    ]) {
      expect(within(view).getByText(label)).toBeVisible()
      expect(within(view).getByText('$0.125')).toBeVisible()
      expect(within(view).queryByText(/1M tokens/)).not.toBeInTheDocument()
    }
  }
)

it('switches time prices in the table without hiding standard models', async () => {
  const user = userEvent.setup()
  const timed = {
    ...base,
    model_name: 'timed-model',
    billing_mode: 'tiered_expr',
    billing_expr:
      'hour("Asia/Shanghai") >= 9 && hour("Asia/Shanghai") < 12 ? tier("peak", p * 3 + c * 9) : tier("off_peak", p * 1.5 + c * 4.5)',
  }
  function TableWithSwitch() {
    const [period, setPeriod] = useState<'off_peak' | 'peak'>('off_peak')
    return (
      <>
        <MarketplaceBillingPeriodSwitch period={period} onChange={setPeriod} />
        <MarketplacePricingTable
          models={[timed, { ...base, model_name: 'standard-model' }]}
          {...rates}
          benchmarkUsdExchangeRate={7}
          period={period}
        />
      </>
    )
  }
  render(<TableWithSwitch />)
  const offPeak = screen.getByRole('button', { name: 'Off-peak period' })
  const peak = screen.getByRole('button', { name: 'Peak period' })
  expect(offPeak).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByText('$0.75')).toBeVisible()
  await user.click(peak)
  expect(peak).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByText('$1.5')).toBeVisible()
  expect(screen.getByText('standard-model')).toBeVisible()
})
