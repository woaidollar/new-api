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
import { act, fireEvent, render, screen } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { beforeEach, expect, it, vi } from 'vitest'

import { BillingHistoryDialog } from '@/features/wallet/components/dialogs/billing-history-dialog'
import en from '@/i18n/locales/en.json'
import zh from '@/i18n/locales/zh.json'
import { api } from '@/lib/api'

import { RechargeFormCard } from '../components/recharge-form-card'

const i18n = createInstance()

beforeEach(async () => {
  await i18n.use(initReactI18next).init({
    lng: 'zh',
    fallbackLng: false,
    nsSeparator: false,
    resources: { en, zh },
    interpolation: { escapeValue: false },
  })
})

it('translates billing history statuses and updates them when the language changes', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({
    data: {
      success: true,
      data: {
        total: 3,
        items: ['success', 'pending', 'expired'].map((status, id) => ({
          id,
          status,
          amount: 10,
          money: 10,
          trade_no: `order-${id}`,
          payment_method: 'stripe',
          create_time: 1,
        })),
      },
    },
  })
  render(
    <I18nextProvider i18n={i18n}>
      <BillingHistoryDialog open onOpenChange={vi.fn()} />
    </I18nextProvider>
  )
  await screen.findByText('order-0')
  for (const label of ['成功', '待确认', '已过期']) {
    expect(screen.getByText(label)).toBeVisible()
  }
  await act(() => i18n.changeLanguage('en'))
  for (const label of ['Success', 'Pending', 'Expired']) {
    expect(screen.getByText(label)).toBeVisible()
  }
})

it.each([
  { priceRatio: 7.3, paid: '584', saved: '146', full: '146' },
  { priceRatio: 0.000123, paid: '0.0098', saved: '0.0025', full: '0.0025' },
])(
  'translates recharge presets and minimum amount without changing precision at price ratio $priceRatio',
  async ({ priceRatio, paid, saved, full }) => {
    render(
      <I18nextProvider i18n={i18n}>
        <RechargeFormCard
          topupInfo={{
            enable_online_topup: true,
            enable_stripe_topup: false,
            pay_methods: [],
            min_topup: 1,
            stripe_min_topup: 1,
            amount_options: [100, 20],
            discount: {},
          }}
          presetAmounts={[{ value: 100, discount: 0.8 }, { value: 20 }]}
          selectedPreset={null}
          topupAmount={1}
          paymentAmount={priceRatio}
          priceRatio={priceRatio}
          calculating={false}
          paymentLoading={null}
          redemptionCode=''
          redeeming={false}
          onSelectPreset={vi.fn()}
          onTopupAmountChange={vi.fn()}
          onPaymentMethodSelect={vi.fn()}
          onRedemptionCodeChange={vi.fn()}
          onRedeem={vi.fn()}
        />
      </I18nextProvider>
    )
    expect(screen.getByRole('button', { name: /^100 / })).toHaveTextContent(
      `优惠 20%支付 ${paid} • 节省 ${saved}`
    )
    expect(screen.getByRole('button', { name: /^20 / })).toHaveTextContent(
      `支付 ${full}`
    )
    expect(screen.getByPlaceholderText('最低 1')).toBeVisible()
    await act(() => i18n.changeLanguage('en'))
    expect(screen.getByRole('button', { name: /^100 / })).toHaveTextContent(
      `20% OFFPay ${paid} • Save ${saved}`
    )
    expect(screen.getByRole('button', { name: /^20 / })).toHaveTextContent(
      `Pay ${full}`
    )
    expect(screen.getByPlaceholderText('Minimum 1')).toBeVisible()
  }
)

it('selects a payment method without showing a continue button', () => {
  const method = { name: 'Alipay', type: 'alipay' }
  const onPaymentMethodSelect = vi.fn()
  const props = {
    topupInfo: {
      enable_online_topup: true,
      enable_stripe_topup: false,
      pay_methods: [method],
      min_topup: 1,
      stripe_min_topup: 1,
      amount_options: [10],
      discount: {},
    },
    presetAmounts: [{ value: 10 }],
    selectedPreset: null,
    topupAmount: 10,
    paymentAmount: 10,
    calculating: false,
    paymentLoading: null,
    redemptionCode: '',
    redeeming: false,
    onSelectPreset: vi.fn(),
    onTopupAmountChange: vi.fn(),
    onPaymentMethodSelect,
    onRedemptionCodeChange: vi.fn(),
    onRedeem: vi.fn(),
  }
  render(
    <I18nextProvider i18n={i18n}>
      <RechargeFormCard {...props} />
    </I18nextProvider>
  )

  fireEvent.click(screen.getByRole('button', { name: 'Alipay' }))
  expect(onPaymentMethodSelect).toHaveBeenCalledWith(method)
  expect(
    screen.queryByRole('button', { name: '前往支付' })
  ).not.toBeInTheDocument()
})

it('places subscription content beside the full recharge form with a responsive divider', () => {
  render(
    <I18nextProvider i18n={i18n}>
      <RechargeFormCard
        topupInfo={{
          enable_online_topup: true,
          enable_stripe_topup: false,
          pay_methods: [],
          min_topup: 1,
          stripe_min_topup: 1,
          amount_options: [],
          discount: {},
        }}
        presetAmounts={[]}
        selectedPreset={null}
        topupAmount={1}
        paymentAmount={1}
        calculating={false}
        paymentLoading={null}
        redemptionCode=''
        redeeming={false}
        onSelectPreset={vi.fn()}
        onTopupAmountChange={vi.fn()}
        onPaymentMethodSelect={vi.fn()}
        onRedemptionCodeChange={vi.fn()}
        onRedeem={vi.fn()}
        subscriptionContent={<div>Subscription plans</div>}
      />
    </I18nextProvider>
  )

  const panel = screen.getByText('Subscription plans').parentElement
  expect(panel).toHaveAttribute('data-slot', 'wallet-subscription-panel')
  expect(panel).toHaveClass('relative', 'border-t', 'xl:border-t-0')
  expect(panel?.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  expect(panel?.firstElementChild).toHaveClass('xl:-top-6', 'xl:-bottom-6')
  expect(panel?.parentElement).toHaveClass(
    'max-w-[1300px]',
    'xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.78fr)]'
  )
  expect(panel?.parentElement?.firstElementChild?.textContent).toContain(
    '支付方式'
  )
  expect(screen.queryByText('Order Summary')).not.toBeInTheDocument()
  expect(screen.queryByText('Total usage')).not.toBeInTheDocument()
  expect(screen.queryByText('Referral program')).not.toBeInTheDocument()
})

it('shows redemption entry in its own tab and submits the entered code', () => {
  const onRedeem = vi.fn()
  const onRedemptionCodeChange = vi.fn()
  const props = {
    topupInfo: {
      enable_online_topup: false,
      enable_stripe_topup: false,
      enable_redemption: true,
      pay_methods: [],
      min_topup: 1,
      stripe_min_topup: 1,
      amount_options: [],
      discount: {},
    },
    presetAmounts: [],
    selectedPreset: null,
    topupAmount: 1,
    paymentAmount: 0,
    calculating: false,
    paymentLoading: null,
    redemptionCode: '',
    redeeming: false,
    onSelectPreset: vi.fn(),
    onTopupAmountChange: vi.fn(),
    onPaymentMethodSelect: vi.fn(),
    onRedemptionCodeChange,
    onRedeem,
  }
  const { rerender } = render(
    <I18nextProvider i18n={i18n}>
      <RechargeFormCard {...props} />
    </I18nextProvider>
  )

  fireEvent.click(screen.getByRole('tab', { name: '兑换码' }))
  const input = screen.getByPlaceholderText('输入您的兑换码')
  expect(input).toBeVisible()
  fireEvent.change(input, { target: { value: 'WELCOME' } })
  expect(onRedemptionCodeChange).toHaveBeenCalledWith('WELCOME')
  rerender(
    <I18nextProvider i18n={i18n}>
      <RechargeFormCard {...props} redemptionCode='WELCOME' />
    </I18nextProvider>
  )
  fireEvent.click(screen.getByRole('button', { name: '兑换额度' }))
  expect(onRedeem).toHaveBeenCalledOnce()
})
