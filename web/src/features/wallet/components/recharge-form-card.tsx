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
import {
  CreditCard,
  Gift,
  ExternalLink,
  Loader2,
  WalletCards,
} from 'lucide-react'
import { useState, useEffect, type ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatNumber, formatQuota } from '@/lib/format'
import { cn } from '@/lib/utils'

import {
  formatCurrency,
  getDiscountLabel,
  getPaymentIcon,
  getMinTopupAmount,
  calculatePresetPricing,
} from '../lib'
import type {
  PaymentMethod,
  PresetAmount,
  TopupInfo,
  CreemProduct,
  WaffoPayMethod,
} from '../types'
import { CreemProductsSection } from './creem-products-section'

interface RechargeFormCardProps {
  topupInfo: TopupInfo | null
  presetAmounts: PresetAmount[]
  selectedPreset: number | null
  onSelectPreset: (preset: PresetAmount) => void
  topupAmount: number
  onTopupAmountChange: (amount: number) => void
  paymentAmount: number
  calculating: boolean
  onPaymentMethodSelect: (method: PaymentMethod) => void
  selectedPaymentMethod?: PaymentMethod
  paymentLoading: string | null
  selectedWaffoMethodIndex?: number | null
  availableBalance?: number
  subscriptionContent?: ReactNode
  redemptionCode: string
  onRedemptionCodeChange: (code: string) => void
  onRedeem: () => void
  redeeming: boolean
  topupLink?: string
  loading?: boolean
  priceRatio?: number
  usdExchangeRate?: number
  creemProducts?: CreemProduct[]
  enableCreemTopup?: boolean
  onCreemProductSelect?: (product: CreemProduct) => void
  enableWaffoTopup?: boolean
  waffoPayMethods?: WaffoPayMethod[]
  waffoMinTopup?: number
  onWaffoMethodSelect?: (method: WaffoPayMethod, index: number) => void
  enableWaffoPancakeTopup?: boolean
}

export function RechargeFormCard({
  topupInfo,
  presetAmounts,
  selectedPreset,
  onSelectPreset,
  topupAmount,
  onTopupAmountChange,
  paymentAmount,
  calculating,
  onPaymentMethodSelect,
  selectedPaymentMethod,
  paymentLoading,
  selectedWaffoMethodIndex,
  availableBalance = 0,
  subscriptionContent,
  redemptionCode,
  onRedemptionCodeChange,
  onRedeem,
  redeeming,
  topupLink,
  loading,
  priceRatio = 1,
  usdExchangeRate = 1,
  creemProducts,
  enableCreemTopup,
  onCreemProductSelect,
  enableWaffoTopup,
  waffoPayMethods,
  waffoMinTopup,
  onWaffoMethodSelect,
  enableWaffoPancakeTopup,
}: RechargeFormCardProps) {
  const { t } = useTranslation()
  const [localAmount, setLocalAmount] = useState(topupAmount.toString())
  const [activeTab, setActiveTab] = useState('topup')

  useEffect(() => {
    // Empty string must survive, otherwise the field can never be cleared
    setLocalAmount((prev) =>
      prev === '' && topupAmount === 0 ? prev : topupAmount.toString()
    )
  }, [topupAmount])

  const handleAmountChange = (value: string) => {
    setLocalAmount(value)
    const numValue = Number.parseInt(value) || 0
    if (numValue >= 0) {
      onTopupAmountChange(numValue)
    }
  }

  const hasConfigurableTopup =
    topupInfo?.enable_online_topup ||
    topupInfo?.enable_stripe_topup ||
    enableWaffoTopup ||
    enableWaffoPancakeTopup
  const hasAnyTopup = hasConfigurableTopup || enableCreemTopup
  const visiblePaymentMethods = (topupInfo?.pay_methods ?? []).filter(
    (method) => method.name.trim() !== '自定义1'
  )
  const hasStandardPaymentMethods = visiblePaymentMethods.length > 0
  const hasWaffoPaymentMethods =
    Array.isArray(waffoPayMethods) && waffoPayMethods.length > 0
  const minTopup = getMinTopupAmount(topupInfo)
  const redemptionEnabled = topupInfo?.enable_redemption !== false

  if (loading) {
    return (
      <Card data-card-hover='false' className='gap-0 overflow-hidden py-0'>
        <CardHeader className='dark:bg-card border-b bg-[#f8f8f8] p-3 !pb-3 sm:p-5 sm:!pb-5'>
          <Skeleton className='h-6 w-32' />
          <Skeleton className='mt-2 h-4 w-48' />
        </CardHeader>
        <CardContent className='space-y-4 p-3 sm:space-y-6 sm:p-5'>
          <div className='space-y-4 sm:space-y-6'>
            {/* Preset Amounts Skeleton */}
            <div className='space-y-3'>
              <Skeleton className='h-3 w-16' />
              <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
                {Array.from({ length: 8 }, (_, index) => `preset-${index}`).map(
                  (key) => (
                    <Skeleton key={key} className='h-[72px] rounded-lg' />
                  )
                )}
              </div>
            </div>

            {/* Custom Amount Input Skeleton */}
            <div className='space-y-3'>
              <Skeleton className='h-3 w-28' />
              <Skeleton className='h-[42px] w-full' />
            </div>

            {/* Payment Methods Skeleton */}
            <div className='space-y-3'>
              <Skeleton className='h-3 w-32' />
              <div className='flex flex-wrap gap-3'>
                {['primary', 'secondary', 'tertiary'].map((key) => (
                  <Skeleton key={key} className='h-10 w-24 rounded-lg' />
                ))}
              </div>
            </div>
          </div>

          {/* Redemption Code Section Skeleton */}
          <div className='space-y-3 border-t pt-8'>
            <Skeleton className='h-3 w-24' />
            <div className='flex gap-2'>
              <Skeleton className='h-10 flex-1' />
              <Skeleton className='h-10 w-20' />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <Card
        data-card-hover='false'
        className='wallet-recharge-card gap-0 overflow-hidden py-0'
      >
        <CardHeader className='bg-card gap-1 border-b p-4'>
          <div className='flex items-start justify-between gap-3'>
            <div className='min-w-0 flex-1'>
              <h3 className='text-foreground text-base font-semibold'>
                {t('Wallet Management')}
              </h3>
              <p className='text-muted-foreground mt-1 text-xs'>
                {t('Top up and redeem')}
              </p>
            </div>
            <div className='flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2'>
              <WalletCards className='text-muted-foreground size-4' />
              <div>
                <div className='text-muted-foreground text-xs'>
                  {t('Remaining CNY balance', {
                    defaultValue: t('Current Balance'),
                  })}
                </div>
                <div className='font-mono text-base leading-tight font-semibold tabular-nums'>
                  {formatQuota(availableBalance)}
                </div>
              </div>
            </div>
          </div>
          <TabsList className='workspace-section-tabs max-w-full flex-wrap justify-start group-data-horizontal/tabs:h-auto'>
            <TabsTrigger value='topup' className='gap-1.5 px-3 text-xs'>
              <CreditCard className='size-3.5' />
              {t('Top up')}
            </TabsTrigger>
            <TabsTrigger value='redeem' className='gap-1.5 px-3 text-xs'>
              <Gift className='size-3.5' />
              {t('Redeem code')}
            </TabsTrigger>
          </TabsList>
        </CardHeader>
        <CardContent className='p-4 sm:p-6'>
          <TabsContent value='topup' className='mt-0'>
            <div
              className={cn(
                'mx-auto w-full',
                subscriptionContent
                  ? 'mx-auto grid w-full max-w-[1300px] gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.78fr)] xl:gap-6'
                  : 'max-w-[1000px]'
              )}
            >
              <div className='min-w-0 space-y-5'>
                {hasAnyTopup ? (
                  <div className='space-y-5'>
                    {hasConfigurableTopup && (
                      <>
                        {presetAmounts.length > 0 && (
                          <div className='space-y-2.5'>
                            <Label className='text-muted-foreground text-sm font-normal'>
                              {t('Amount')}
                            </Label>
                            <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 xl:grid-cols-4'>
                              {presetAmounts.map((preset) => {
                                const discount =
                                  preset.discount ||
                                  topupInfo?.discount?.[preset.value] ||
                                  1.0
                                const {
                                  displayValue,
                                  actualPrice,
                                  savedAmount,
                                  hasDiscount,
                                } = calculatePresetPricing(
                                  preset.value,
                                  priceRatio,
                                  discount,
                                  usdExchangeRate
                                )
                                return (
                                  <Button
                                    key={preset.value}
                                    variant='outline'
                                    className={cn(
                                      'flex min-h-[72px] flex-col items-start rounded-lg bg-transparent px-3 py-2.5 text-left whitespace-normal hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent sm:min-h-[72px] sm:p-3',
                                      selectedPreset === preset.value
                                        ? 'border-primary bg-transparent text-foreground'
                                        : 'border-border bg-transparent'
                                    )}
                                    onClick={() => onSelectPreset(preset)}
                                  >
                                    <div className='flex w-full items-center justify-between'>
                                      <div className='text-foreground text-base font-semibold'>
                                        {formatNumber(displayValue)}
                                      </div>
                                      {hasDiscount && (
                                        <div className='text-[11px] font-normal text-green-600'>
                                          {getDiscountLabel(discount, t)}
                                        </div>
                                      )}
                                    </div>
                                    <div className='text-muted-foreground mt-1 w-full text-xs'>
                                      {hasDiscount && savedAmount > 0 ? (
                                        <Trans
                                          t={t}
                                          i18nKey='Pay {{amount}} <savings>• Save {{saved}}</savings>'
                                          values={{
                                            amount: formatCurrency(actualPrice),
                                            saved: formatCurrency(savedAmount),
                                          }}
                                          components={{
                                            savings: (
                                              <span className='text-green-600' />
                                            ),
                                          }}
                                        />
                                      ) : (
                                        t('Pay {{amount}}', {
                                          amount: formatCurrency(actualPrice),
                                        })
                                      )}
                                    </div>
                                  </Button>
                                )
                              })}
                            </div>
                          </div>
                        )}

                        <div className='space-y-2.5'>
                          <Label
                            htmlFor='topup-amount'
                            className='text-muted-foreground text-sm font-normal'
                          >
                            {t('Custom Amount')}
                          </Label>
                          <div className='grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(190px,0.55fr)] sm:items-center'>
                            <Input
                              id='topup-amount'
                              type='number'
                              value={localAmount}
                              onChange={(e) =>
                                handleAmountChange(e.target.value)
                              }
                              min={minTopup}
                              placeholder={t('Minimum {{amount}}', {
                                amount: minTopup,
                              })}
                              className='h-10 bg-transparent text-sm disabled:bg-transparent dark:bg-transparent dark:disabled:bg-transparent'
                            />
                            <div className='bg-muted/20 flex min-h-10 items-center justify-between gap-2 rounded-md border px-3'>
                              <span className='text-muted-foreground truncate text-xs'>
                                {t('Amount to pay:')}
                              </span>
                              {calculating ? (
                                <Skeleton className='h-5 w-16' />
                              ) : (
                                <span className='text-sm font-semibold'>
                                  {formatCurrency(paymentAmount)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className='space-y-2.5'>
                          <Label className='text-muted-foreground text-sm font-normal'>
                            {t('Payment Method')}
                          </Label>
                          {hasStandardPaymentMethods ? (
                            <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3'>
                              {visiblePaymentMethods.map((method) => {
                                let displayName = method.name
                                if (method.type === 'alipay') {
                                  displayName = 'Alipay'
                                } else if (method.type === 'wxpay') {
                                  displayName = 'WeChat Pay'
                                }
                                const minTopup = Math.max(
                                  method.min_topup || 0,
                                  getMinTopupAmount(topupInfo)
                                )
                                const disabled = minTopup > topupAmount
                                const disabledReason = disabled
                                  ? t('Minimum topup amount: {{amount}}', {
                                      amount: minTopup,
                                    })
                                  : undefined
                                const disabledLabel = disabled
                                  ? `${t('Minimum:')} ${minTopup}`
                                  : undefined

                                const button = (
                                  <Button
                                    key={method.type}
                                    variant='outline'
                                    onClick={() =>
                                      onPaymentMethodSelect(method)
                                    }
                                    disabled={disabled || !!paymentLoading}
                                    aria-pressed={
                                      selectedPaymentMethod?.type ===
                                      method.type
                                    }
                                    title={disabledReason}
                                    aria-label={
                                      disabledReason
                                        ? `${displayName}. ${disabledReason}`
                                        : displayName
                                    }
                                    className={cn(
                                      'min-h-11 min-w-0 justify-start gap-2 rounded-lg bg-transparent px-3 py-2 text-left text-sm hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent',
                                      selectedPaymentMethod?.type ===
                                        method.type &&
                                        'border-primary bg-transparent'
                                    )}
                                  >
                                    {paymentLoading === method.type ? (
                                      <Loader2 className='h-4 w-4 animate-spin' />
                                    ) : (
                                      getPaymentIcon(
                                        method.type,
                                        'h-4 w-4',
                                        method.icon,
                                        displayName
                                      )
                                    )}
                                    <span className='flex min-w-0 flex-col items-start gap-0.5'>
                                      <span className='text-foreground max-w-full truncate'>
                                        {displayName}
                                      </span>
                                      {disabledLabel && (
                                        <span className='text-muted-foreground max-w-full truncate text-[11px] leading-4 font-normal'>
                                          {disabledLabel}
                                        </span>
                                      )}
                                    </span>
                                  </Button>
                                )

                                return disabled ? (
                                  <TooltipProvider key={method.type}>
                                    <Tooltip>
                                      <TooltipTrigger render={button} />
                                      <TooltipContent>
                                        {disabledReason}
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                ) : (
                                  button
                                )
                              })}
                            </div>
                          ) : null}
                          {!hasStandardPaymentMethods &&
                            !hasWaffoPaymentMethods && (
                              <Alert>
                                <AlertDescription>
                                  {t(
                                    'No payment methods available. Please contact administrator.'
                                  )}
                                </AlertDescription>
                              </Alert>
                            )}
                        </div>

                        {enableWaffoTopup &&
                          hasWaffoPaymentMethods &&
                          onWaffoMethodSelect && (
                            <div className='space-y-2.5'>
                              <Label className='text-muted-foreground text-sm font-normal'>
                                {t('Waffo Payment')}
                              </Label>
                              <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3'>
                                {waffoPayMethods?.map((method, index) => {
                                  const loadingKey = `waffo-${index}`
                                  const methodKey = `${method.payMethodType ?? 'unknown'}-${method.payMethodName ?? method.name}`
                                  const waffoMin = waffoMinTopup || 0
                                  const belowMin = waffoMin > topupAmount
                                  const disabledReason = belowMin
                                    ? t('Minimum topup amount: {{amount}}', {
                                        amount: waffoMin,
                                      })
                                    : undefined
                                  const disabledLabel = belowMin
                                    ? `${t('Minimum:')} ${waffoMin}`
                                    : undefined

                                  let methodIcon = getPaymentIcon('waffo')
                                  if (paymentLoading === loadingKey) {
                                    methodIcon = (
                                      <Loader2 className='h-4 w-4 animate-spin' />
                                    )
                                  } else if (method.icon) {
                                    methodIcon = (
                                      <img
                                        src={method.icon}
                                        alt={method.name}
                                        className='h-4 w-4 object-contain'
                                      />
                                    )
                                  }

                                  const button = (
                                    <Button
                                      key={methodKey}
                                      variant='outline'
                                      onClick={() =>
                                        onWaffoMethodSelect(method, index)
                                      }
                                      disabled={belowMin || !!paymentLoading}
                                      aria-pressed={
                                        selectedWaffoMethodIndex === index
                                      }
                                      title={disabledReason}
                                      aria-label={
                                        disabledReason
                                          ? `${method.name}. ${disabledReason}`
                                          : method.name
                                      }
                                      className={cn(
                                        'min-h-11 min-w-0 justify-start gap-2 rounded-lg bg-transparent px-3 py-2 text-left text-sm hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent',
                                        selectedWaffoMethodIndex === index &&
                                          'border-primary bg-transparent'
                                      )}
                                    >
                                      {methodIcon}
                                      <span className='flex min-w-0 flex-col items-start gap-0.5'>
                                        <span className='max-w-full truncate'>
                                          {method.name}
                                        </span>
                                        {disabledLabel && (
                                          <span className='text-muted-foreground max-w-full truncate text-[11px] leading-4 font-normal'>
                                            {disabledLabel}
                                          </span>
                                        )}
                                      </span>
                                    </Button>
                                  )

                                  return belowMin ? (
                                    <TooltipProvider key={methodKey}>
                                      <Tooltip>
                                        <TooltipTrigger render={button} />
                                        <TooltipContent>
                                          {disabledReason}
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  ) : (
                                    button
                                  )
                                })}
                              </div>
                            </div>
                          )}
                      </>
                    )}
                  </div>
                ) : (
                  <Alert>
                    <AlertDescription>
                      {t(
                        'Online topup is not enabled. Please use redemption code or contact administrator.'
                      )}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Creem Products Section */}
                {enableCreemTopup &&
                  Array.isArray(creemProducts) &&
                  creemProducts.length > 0 &&
                  onCreemProductSelect && (
                    <div className='space-y-2.5 border-t pt-5'>
                      <Label className='text-muted-foreground text-sm font-normal'>
                        {t('Creem Payment')}
                      </Label>
                      <CreemProductsSection
                        products={creemProducts}
                        onProductSelect={onCreemProductSelect}
                      />
                    </div>
                  )}
              </div>
              {subscriptionContent && (
                <div
                  data-slot='wallet-subscription-panel'
                  className='relative min-w-0 border-t pt-5 xl:border-t-0 xl:pt-0'
                >
                  <div
                    aria-hidden='true'
                    className='hidden xl:absolute xl:-top-6 xl:-bottom-6 xl:left-0 xl:block xl:border-l'
                  />
                  {subscriptionContent}
                </div>
              )}
            </div>
          </TabsContent>
          <TabsContent value='redeem' className='mt-0'>
            <div className='mx-auto w-full max-w-3xl py-4 sm:py-8'>
              <div className='mb-4'>
                <h4 className='text-foreground text-sm font-medium'>
                  {t('Have a Code?')}
                </h4>
                <p className='text-muted-foreground mt-1 text-xs'>
                  {t('Enter your redemption code')}
                </p>
              </div>
              {redemptionEnabled ? (
                <div className='space-y-3 rounded-xl border p-4 sm:p-5'>
                  <Input
                    id='redemption-code'
                    value={redemptionCode}
                    onChange={(e) => onRedemptionCodeChange(e.target.value)}
                    placeholder={t('Enter your redemption code')}
                    className='h-10 text-sm'
                  />
                  <Button
                    onClick={onRedeem}
                    disabled={redeeming || !redemptionCode.trim()}
                    className='h-10 w-full text-sm'
                  >
                    {redeeming && (
                      <Loader2 className='mr-2 size-4 animate-spin' />
                    )}
                    {t('Redeem')}
                  </Button>
                </div>
              ) : (
                <Alert>
                  <AlertDescription>
                    {t(
                      'Redemption codes are disabled until the administrator confirms compliance terms.'
                    )}
                  </AlertDescription>
                </Alert>
              )}
              {topupLink && (
                <p className='text-muted-foreground mt-4 text-xs'>
                  {t('Need a redemption code?')}{' '}
                  <a
                    href={topupLink}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='inline-flex items-center gap-1 underline-offset-4 hover:underline'
                  >
                    {t('Get one here')}
                    <ExternalLink className='size-3' />
                  </a>
                </p>
              )}
            </div>
          </TabsContent>
        </CardContent>
      </Card>
    </Tabs>
  )
}
