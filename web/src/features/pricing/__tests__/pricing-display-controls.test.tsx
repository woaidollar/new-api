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
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, test } from 'vitest'

import { PricingDisplayControls } from '../components/pricing-display-controls'
import type { TokenUnit } from '../types'

function Controls() {
  const [recharge, setRecharge] = useState(false)
  const [ratios, setRatios] = useState(false)
  const [unit, setUnit] = useState<TokenUnit>('M')
  const [sort, setSort] = useState('recommended')
  return (
    <PricingDisplayControls
      showRechargePrice={recharge}
      onRechargePriceChange={setRecharge}
      showRatios={ratios}
      onRatiosChange={setRatios}
      tokenUnit={unit}
      onTokenUnitChange={setUnit}
      sortBy={sort}
      onSortChange={setSort}
    />
  )
}

test('recharge and ratio switches can be enabled and disabled independently', async () => {
  const user = userEvent.setup()
  render(<Controls />)
  const recharge = screen.getByRole('switch', { name: 'Recharge' })
  const ratio = screen.getByRole('switch', { name: 'Ratio mode' })
  await user.click(recharge)
  expect(recharge).toBeChecked()
  expect(ratio).not.toBeChecked()
  await user.click(ratio)
  expect(ratio).toBeChecked()
  await user.click(recharge)
  expect(recharge).not.toBeChecked()
  expect(ratio).toBeChecked()
})

test('token unit switches between millions and thousands without clearing selection', async () => {
  const user = userEvent.setup()
  render(<Controls />)
  const million = screen.getByRole('button', { name: '/1M' })
  const thousand = screen.getByRole('button', { name: '/1K' })
  expect(million).toHaveAttribute('aria-pressed', 'true')
  await user.click(thousand)
  expect(thousand).toHaveAttribute('aria-pressed', 'true')
  expect(million).toHaveAttribute('aria-pressed', 'false')
  await user.click(thousand)
  expect(thousand).toHaveAttribute('aria-pressed', 'true')
  await user.click(million)
  expect(million).toHaveAttribute('aria-pressed', 'true')
})

test('selecting a usage sort updates the sort button label', async () => {
  const user = userEvent.setup()
  render(<Controls />)
  await user.click(screen.getByRole('button', { name: 'Recommended' }))
  await user.click(
    await screen.findByRole('menuitem', { name: 'Most requests' })
  )
  expect(screen.getByRole('button', { name: 'Most requests' })).toBeVisible()
})
