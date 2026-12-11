/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import { MarketplacePricingTable } from '../components/marketplace-pricing-table'
import type { PricingModel } from '../types'

afterEach(cleanup)

function contextPricedModel(): PricingModel {
  return {
    id: 1,
    model_name: 'context-model',
    vendor_name: 'OpenAI',
    quota_type: 0,
    model_ratio: 1,
    completion_ratio: 1,
    enable_groups: ['default'],
    billing_mode: 'tiered_expr',
    billing_expr:
      'len <= 272000 ? tier("0_272k", p * 0.96 + c * 4.8) : tier("272k_plus", p * 1.92 + c * 7.2)',
  }
}

it('keeps one model row and changes its price when the context tier changes', () => {
  const result = render(
    <MarketplacePricingTable
      models={[contextPricedModel()]}
      groupRatio={1}
      priceRate={1}
      usdExchangeRate={7}
      benchmarkUsdExchangeRate={7}
      mode='group'
      contextTier='short'
      contextTierModelNames={['context-model']}
    />
  )

  const table = screen.getByRole('table')
  const rows = within(table).getAllByRole('row')
  expect(rows).toHaveLength(2)
  expect(
    within(table).queryByRole('columnheader', { name: 'Tier' })
  ).not.toBeInTheDocument()
  expect(within(rows[1]).getByText('Official price $0.96')).toBeVisible()

  result.rerender(
    <MarketplacePricingTable
      models={[contextPricedModel()]}
      groupRatio={1}
      priceRate={1}
      usdExchangeRate={7}
      benchmarkUsdExchangeRate={7}
      mode='group'
      contextTier='long'
      contextTierModelNames={['context-model']}
    />
  )

  const updatedRows = within(table).getAllByRole('row')
  expect(updatedRows).toHaveLength(2)
  expect(within(updatedRows[1]).getByText('Official price $1.92')).toBeVisible()
})

it('shows Anthropic context-priced models as labeled price subrows', () => {
  const model = contextPricedModel()
  model.model_name = 'claude-context-model'
  model.vendor_name = 'Anthropic'

  render(
    <MarketplacePricingTable
      models={[model]}
      groupRatio={1}
      priceRate={1}
      usdExchangeRate={7}
      benchmarkUsdExchangeRate={7}
      mode='group'
    />
  )

  const table = screen.getByRole('table')
  const rows = within(table).getAllByRole('row')
  expect(rows).toHaveLength(3)
  expect(
    within(table).queryByRole('columnheader', { name: 'Billing period' })
  ).not.toBeInTheDocument()
  expect(within(table).getAllByRole('columnheader')).toHaveLength(4)
  expect(
    within(rows[1]).getByText((_content, element) =>
      element?.classList.contains('plaza-context-tier')
    )
  ).toHaveTextContent('Context length ≤ 272K')
  expect(
    within(rows[2]).getByText((_content, element) =>
      element?.classList.contains('plaza-context-tier')
    )
  ).toHaveTextContent('Context length > 272K')
  expect(within(table).getAllByText('claude-context-model')).toHaveLength(2)
  expect(rows[1]).toHaveClass('plaza-context-pricing-row')
  expect(within(rows[1]).getByText('Official price $0.96')).toBeVisible()
  expect(within(rows[2]).getByText('Official price $1.92')).toBeVisible()
})
