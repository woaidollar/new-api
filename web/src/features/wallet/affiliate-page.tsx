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
import { ArrowUpRight } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { SectionPageLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { TransferDialog } from '@/features/wallet/components/dialogs/transfer-dialog'
import { ReferralCalculator } from '@/features/wallet/components/referral-calculator'
import { ReferralCommissionTable } from '@/features/wallet/components/referral-commission-table'
import { useAffiliate } from '@/features/wallet/hooks/use-affiliate'
import { useTopupInfo } from '@/features/wallet/hooks/use-topup-info'
import type { UserWalletData } from '@/features/wallet/types'
import { toIntlLocale } from '@/i18n/languages'
import { getSelf } from '@/lib/api'
import { formatNumber, formatQuota } from '@/lib/format'
import { handleServerError } from '@/lib/handle-server-error'

export function AffiliatePage() {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [user, setUser] = useState<UserWalletData | null>(null)
  const [transferDialogOpen, setTransferDialogOpen] = useState(false)
  const { topupInfo } = useTopupInfo()
  const {
    affiliateCode,
    affiliateLink,
    loading: affiliateLoading,
    transferring,
    transferQuota,
  } = useAffiliate()

  const fetchUser = useCallback(async () => {
    try {
      const response = await getSelf()
      if (response.success && response.data) {
        setUser(response.data as UserWalletData)
      }
    } catch (error) {
      handleServerError(error)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) void fetchUser()
    })
    return () => {
      cancelled = true
    }
  }, [fetchUser])

  const handleTransfer = useCallback(
    async (quota: number) => {
      const success = await transferQuota(quota)
      if (success) await fetchUser()
      return success
    },
    [fetchUser, transferQuota]
  )

  const hasRewards = (user?.aff_quota ?? 0) > 0
  const complianceConfirmed = topupInfo?.payment_compliance_confirmed !== false
  const rate = user?.referral_recharge_percent
  const stats = [
    {
      label: t('Invited'),
      value: user && formatNumber(user.aff_count, locale),
    },
    {
      label: t('Available Rewards'),
      value: user && formatQuota(user.aff_quota),
      action: (
        <Button
          size='sm'
          variant='link'
          className='h-auto max-w-full gap-1 p-0 font-normal whitespace-normal text-orange-700 dark:text-orange-400'
          onClick={() => setTransferDialogOpen(true)}
          disabled={!hasRewards || !complianceConfirmed}
        >
          {t('Transfer to Balance')}
          <ArrowUpRight aria-hidden='true' />
        </Button>
      ),
    },
    {
      label: t('Total Earned'),
      value: user && formatQuota(user.aff_history_quota),
    },
  ]

  return (
    <>
      <SectionPageLayout contentClassName='px-3 py-4 sm:px-6 sm:py-6'>
        <SectionPageLayout.Content>
          <section className='bg-card text-card-foreground @container overflow-hidden rounded-xl border dark:bg-transparent'>
            <div className='grid gap-5 border-b p-4 @lg:p-6 @4xl:grid-cols-[1.15fr_1fr] @4xl:gap-[3cqw] @6xl:p-8'>
              <div className='flex min-w-0 flex-col justify-center'>
                <h1 className='text-foreground/80 text-2xl font-medium tracking-tight @2xl:text-[clamp(1.75rem,3.4cqw,2.5rem)] @2xl:leading-tight'>
                  {t('Invite Rewards')}
                </h1>
                <p className='text-muted-foreground mt-3 text-base leading-relaxed font-normal @2xl:text-lg'>
                  {rate != null && rate > 0 ? (
                    <Trans
                      t={t}
                      i18nKey='Earn <rate>{{percent}}%</rate> cashback when friends sign up and top up.'
                      values={{ percent: rate }}
                      components={{
                        rate: (
                          <strong className='text-[1.45em] leading-none whitespace-nowrap text-orange-600 underline decoration-orange-200 decoration-4 underline-offset-2 dark:text-orange-400 dark:decoration-orange-900' />
                        ),
                      }}
                    />
                  ) : (
                    t('Share your link or invitation code with friends.')
                  )}
                </p>
                <div className='mt-6 space-y-4'>
                  {affiliateLoading ? (
                    <Skeleton className='h-24 w-full' />
                  ) : (
                    <>
                      <InputGroup className='bg-background h-11 pr-0.5 dark:bg-transparent'>
                        <InputGroupInput
                          aria-label={t('Invitation link')}
                          value={affiliateLink || '—'}
                          readOnly
                          className='truncate px-3 text-sm'
                        />
                        {affiliateLink && (
                          <CopyButton
                            value={affiliateLink}
                            variant='default'
                            size='sm'
                            className='h-10 gap-2 bg-neutral-900 px-4 text-sm text-white hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white'
                            tooltip={t('Copy referral link')}
                          >
                            {t('Copy Link')}
                          </CopyButton>
                        )}
                      </InputGroup>
                      <div className='flex items-center gap-2'>
                        <Label
                          htmlFor='affiliate-code'
                          className='text-muted-foreground text-sm font-normal'
                        >
                          {t('Invitation code')}
                        </Label>
                        <Input
                          id='affiliate-code'
                          value={affiliateCode || '—'}
                          readOnly
                          size={affiliateCode.length || 1}
                          className='w-auto max-w-32 min-w-16 border-0 bg-orange-50 px-2 text-center font-semibold text-orange-950 md:text-base dark:bg-transparent dark:text-orange-200'
                        />
                        {affiliateCode && (
                          <CopyButton
                            value={affiliateCode}
                            variant='outline'
                            className='text-muted-foreground size-8'
                            tooltip={t('Copy invitation code')}
                          />
                        )}
                      </div>
                    </>
                  )}
                </div>
                <dl className='mt-5 grid grid-cols-[1fr_1.5fr_1fr] border-t pt-5 @lg:mt-6 @lg:pt-6'>
                  {stats.map(({ label, value, action }) => (
                    <div
                      key={label}
                      className='min-w-0 px-2 not-first:border-l first:pl-0 last:pr-0 @lg:px-[1.6cqw]'
                    >
                      <dt className='text-muted-foreground text-xs [overflow-wrap:anywhere] @lg:text-sm'>
                        {label}
                      </dt>
                      <dd className='mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-base font-semibold tabular-nums @lg:text-xl @6xl:text-2xl'>
                        <span className='min-w-0 [overflow-wrap:anywhere]'>
                          {value ?? <Skeleton className='h-7 w-12' />}
                        </span>
                        {action}
                      </dd>
                    </div>
                  ))}
                </dl>
                {!complianceConfirmed && (
                  <p className='text-muted-foreground mt-3 text-xs'>
                    {t(
                      'Referral reward transfer is disabled until the administrator confirms compliance terms.'
                    )}
                  </p>
                )}
              </div>
              <ReferralCalculator rate={rate} />
            </div>
            <div className='p-4 @lg:p-6 @6xl:px-8'>
              <ReferralCommissionTable />
            </div>
          </section>
        </SectionPageLayout.Content>
      </SectionPageLayout>

      <TransferDialog
        open={transferDialogOpen}
        onOpenChange={setTransferDialogOpen}
        onConfirm={handleTransfer}
        availableQuota={user?.aff_quota ?? 0}
        transferring={transferring}
      />
    </>
  )
}
