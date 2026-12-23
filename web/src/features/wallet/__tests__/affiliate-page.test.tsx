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
  get: vi.fn(),
  useAffiliate: vi.fn(),
  useTopupInfo: vi.fn(),
}))

vi.mock('@/lib/api', () => ({
  getSelf: mocks.getSelf,
  api: { get: mocks.get },
}))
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
  mocks.get.mockResolvedValue({
    data: {
      success: true,
      data: {
        total: 1,
        items: [
          {
            id: 1,
            topup_id: 4,
            invitee_id: 23,
            base_quota: 500000,
            percent: 10,
            reward_quota: 50000,
            create_time: 1700000000,
          },
        ],
      },
    },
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
      referral_recharge_percent: 12.5,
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

it('shows invitation metrics, code, link and commission history', async () => {
  renderAffiliatePage()

  expect(await screen.findByText('12')).toBeVisible()
  expect(screen.getByText('Available Rewards')).toBeVisible()
  expect(
    screen.getByRole('heading', { name: 'Cashback calculator' })
  ).toBeVisible()
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'Invite Rewards'
  )
  expect(screen.getAllByText('12.5%')).toHaveLength(2)
  expect(screen.getByText('Total Earned')).toBeVisible()
  expect(screen.getByLabelText('Invitation code')).toHaveValue('ABCD')
  expect(screen.getByLabelText('Invitation link')).toHaveValue(
    'https://example.com/sign-up?aff=ABCD'
  )
  expect(
    screen.getByRole('button', { name: 'Copy invitation code' })
  ).toBeVisible()
  expect(
    screen.getByRole('button', { name: 'Copy referral link' })
  ).toBeVisible()
  expect(screen.getByText('Commission rate')).toBeVisible()
  expect(await screen.findByText('#23')).toBeVisible()
  expect(screen.getByText('10%')).toBeVisible()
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

it('copies the code and link from their respective fields', async () => {
  const user = userEvent.setup()
  renderAffiliatePage()

  await user.click(
    await screen.findByRole('button', { name: 'Copy invitation code' })
  )
  expect(await navigator.clipboard.readText()).toBe('ABCD')

  await user.click(screen.getByRole('button', { name: 'Copy referral link' }))
  expect(await navigator.clipboard.readText()).toBe(
    'https://example.com/sign-up?aff=ABCD'
  )
})

it('keeps invitation sharing available without advertising cashback at zero percent', async () => {
  mocks.getSelf.mockResolvedValueOnce({
    success: true,
    data: {
      aff_count: 0,
      aff_quota: 0,
      aff_history_quota: 0,
      referral_recharge_percent: 0,
    },
  })
  await i18n.changeLanguage('zh')
  renderAffiliatePage()
  expect(await screen.findByText('0%')).toBeVisible()
  expect(screen.getByText('分享邀请链接或邀请码，邀请好友加入。')).toBeVisible()
  expect(screen.getByLabelText('预计返现')).toHaveTextContent(/0$/)
  expect(screen.getByRole('button', { name: '复制推荐链接' })).toBeEnabled()
  expect(screen.getByRole('button', { name: '转移到余额' })).toBeDisabled()
})

it('keeps current cashback separate from historical commissions in Chinese', async () => {
  await i18n.changeLanguage('zh')
  renderAffiliatePage()
  expect(await screen.findAllByText('12.5%')).toHaveLength(2)
  expect(screen.getByLabelText('预计返现')).toHaveTextContent('62.5')
  expect(await screen.findByText('10%')).toBeVisible()
  expect(screen.getByRole('columnheader', { name: '返佣金额' })).toHaveClass(
    'last:text-right'
  )
})

it('copies the full URL even when the invitation field truncates a long link', async () => {
  const user = userEvent.setup()
  const code = 'a'.repeat(100)
  const link = `https://example.com/sign-up?aff=${code}`
  mocks.useAffiliate.mockReturnValue({
    affiliateCode: code,
    loading: false,
    affiliateLink: link,
  })
  renderAffiliatePage()
  expect(screen.getByLabelText('Invitation link')).toHaveClass('truncate')
  await user.click(screen.getByRole('button', { name: 'Copy referral link' }))
  expect(await navigator.clipboard.readText()).toBe(link)
})

it('keeps sharing available while retrying an empty commission history', async () => {
  mocks.get.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({
    data: { success: true, data: { total: 0, items: [] } },
  })
  const user = userEvent.setup()
  renderAffiliatePage()
  await user.click(await screen.findByRole('button', { name: 'Retry' }))
  expect(await screen.findByText('No commission records yet')).toBeVisible()
  expect(
    screen.getByRole('button', { name: 'Copy referral link' })
  ).toBeEnabled()
})

it('calculates cashback using the configured rate when adjusting the slider', async () => {
  mocks.getSelf.mockResolvedValueOnce({
    success: true,
    data: {
      aff_count: 0,
      aff_quota: 0,
      aff_history_quota: 0,
      referral_recharge_percent: 5,
    },
  })
  const user = userEvent.setup()
  renderAffiliatePage()
  await screen.findAllByText('5%')
  // Base UI hides the thumb until layout is measured. JSDOM reports zero width.
  const slider = screen.getByRole('slider', { hidden: true })
  expect(slider).toHaveAttribute(
    'aria-labelledby',
    screen.getByText('Friends’ total credited top-ups').id
  )
  const estimate = screen.getByLabelText('Estimated cashback')
  expect(slider).toHaveValue('500')
  expect(estimate).toHaveTextContent(/25$/)
  slider.focus()
  await user.keyboard('{End}')
  expect(estimate).toHaveTextContent(/50$/)
  await user.keyboard('{Home}')
  expect(estimate).toHaveTextContent(/0$/)
  expect(
    screen.getByRole('button', { name: 'Transfer to Balance' })
  ).toBeDisabled()
})

it('does not present an absent rate from an older server as zero', async () => {
  mocks.getSelf.mockResolvedValueOnce({
    success: true,
    data: { aff_count: 4, aff_quota: 0, aff_history_quota: 0 },
  })
  renderAffiliatePage()
  await screen.findByText('4')
  expect(screen.getByLabelText('Estimated cashback')).toHaveTextContent('—')
  expect(screen.queryByText('0%')).not.toBeInTheDocument()
})
