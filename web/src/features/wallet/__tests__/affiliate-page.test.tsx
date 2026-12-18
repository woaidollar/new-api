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
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { beforeEach, expect, it, vi } from 'vitest'

import en from '@/i18n/locales/en.json'
import zh from '@/i18n/locales/zh.json'

import { AffiliatePage } from '../affiliate-page'

const mocks = vi.hoisted(() => ({
  getSelf: vi.fn(),
  useAffiliate: vi.fn(),
  useTopupInfo: vi.fn(),
}))

vi.mock('@/lib/api', () => ({ getSelf: mocks.getSelf }))
vi.mock('../hooks/use-affiliate', () => ({ useAffiliate: mocks.useAffiliate }))
vi.mock('../hooks/use-topup-info', () => ({
  useTopupInfo: mocks.useTopupInfo,
}))

const i18n = createInstance()

function renderAffiliatePage() {
  return render(
    <I18nextProvider i18n={i18n}>
      <AffiliatePage />
    </I18nextProvider>
  )
}

beforeEach(async () => {
  await i18n.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    nsSeparator: false,
    resources: { en, zh },
    interpolation: { escapeValue: false },
  })
  mocks.getSelf.mockResolvedValue({
    success: true,
    data: {
      id: 1,
      username: 'alice',
      quota: 1000000,
      used_quota: 0,
      request_count: 0,
      aff_quota: 500000,
      aff_history_quota: 1500000,
      aff_count: 12,
      group: 'default',
    },
  })
  mocks.useAffiliate.mockReturnValue({
    affiliateCode: 'ABCD',
    affiliateLink: 'https://example.com/sign-up?aff=ABCD',
    loading: false,
    transferring: false,
    transferQuota: vi.fn(),
  })
  mocks.useTopupInfo.mockReturnValue({
    topupInfo: { payment_compliance_confirmed: true },
    loading: false,
  })
})

it('shows the current invitation metrics, code and link without invented commission fields', async () => {
  renderAffiliatePage()

  expect(await screen.findByText('12')).toBeVisible()
  expect(screen.getByText('Available Rewards')).toBeVisible()
  expect(screen.getByText('Total Earned')).toBeVisible()
  expect(screen.getByLabelText('Invitation code')).toHaveValue('ABCD')
  expect(screen.getByLabelText('Invitation link')).toHaveValue(
    'https://example.com/sign-up?aff=ABCD'
  )
  expect(screen.getByRole('button', { name: 'Copy invitation code' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Copy referral link' })).toBeVisible()
  expect(screen.queryByText('Commission rate')).not.toBeInTheDocument()
})

it('keeps reward transfer disabled until compliance is confirmed', async () => {
  mocks.useTopupInfo.mockReturnValue({
    topupInfo: { payment_compliance_confirmed: false },
    loading: false,
  })
  renderAffiliatePage()

  const transfer = await screen.findByRole('button', {
    name: 'Transfer to Balance',
  })
  expect(transfer).toBeDisabled()
  expect(
    screen.getByText(
      'Referral reward transfer is disabled until the administrator confirms compliance terms.'
    )
  ).toBeVisible()
})

it('opens the existing transfer dialog when rewards can be moved to balance', async () => {
  renderAffiliatePage()
  const user = userEvent.setup()

  await user.click(
    await screen.findByRole('button', { name: 'Transfer to Balance' })
  )

  expect(await screen.findByRole('dialog')).toBeVisible()
  expect(screen.getByLabelText('Transfer Amount')).toBeVisible()
})
