import { ArrowRightLeft } from 'lucide-react'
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
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { SectionPageLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { TransferDialog } from '@/features/wallet/components/dialogs/transfer-dialog'
import { useAffiliate } from '@/features/wallet/hooks/use-affiliate'
import { useTopupInfo } from '@/features/wallet/hooks/use-topup-info'
import type { UserWalletData } from '@/features/wallet/types'
import { toIntlLocale } from '@/i18n/languages'
import { getSelf } from '@/lib/api'
import { formatNumber, formatQuota } from '@/lib/format'
import { handleServerError } from '@/lib/handle-server-error'
import { cn } from '@/lib/utils'

export function AffiliatePage() {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [user, setUser] = useState<UserWalletData | null>(null)
  const [userLoading, setUserLoading] = useState(true)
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
    } finally {
      setUserLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchUser()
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
  const stats = [
    {
      label: t('Invites'),
      value: user ? formatNumber(user.aff_count, locale) : null,
    },
    {
      label: t('Available Rewards'),
      valueClassName: 'text-blue-600 dark:text-blue-400',
      value: user ? formatQuota(user.aff_quota) : null,
    },
    {
      label: t('Total Earned'),
      value: user ? formatQuota(user.aff_history_quota) : null,
    },
  ]

  return (
    <>
      <SectionPageLayout contentClassName='px-4 pt-6 pb-6 sm:px-6'>
        <SectionPageLayout.Content>
          <Card
            data-card-hover='false'
            className='account-settings-panel gap-0 overflow-hidden py-0 dark:bg-transparent'
            style={{
              fontFamily:
                '"Public Sans Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            }}
          >
            <CardHeader className='bg-card flex flex-wrap items-center justify-between gap-3 border-b p-4'>
              <div className='min-w-0 flex-auto'>
                <h1 className='text-foreground text-base font-semibold'>
                  {t('Invite Rewards')}
                </h1>
                <p className='text-muted-foreground mt-1 text-xs'>
                  {t(
                    'Earn rewards when users join through your referral link. Transfer accumulated rewards to your balance anytime.'
                  )}
                </p>
              </div>
              <Button
                size='sm'
                className='font-normal'
                onClick={() => setTransferDialogOpen(true)}
                disabled={userLoading || !hasRewards || !complianceConfirmed}
              >
                <ArrowRightLeft />
                {t('Transfer to Balance')}
              </Button>
            </CardHeader>
            <dl className='grid grid-cols-3 divide-x border-b py-5'>
              {stats.map((stat) => (
                <div key={stat.label} className='min-w-0 px-3 sm:px-6'>
                  <dt className='text-muted-foreground text-xs'>
                    {stat.label}
                  </dt>
                  <dd
                    className={cn(
                      'mt-1.5 text-base font-semibold break-all tabular-nums',
                      stat.valueClassName
                    )}
                  >
                    {stat.value ?? <Skeleton className='h-7 w-28 max-w-full' />}
                  </dd>
                </div>
              ))}
            </dl>
            <CardContent className='space-y-4 p-4 sm:p-6'>
              <div>
                <h2 className='text-foreground text-sm font-medium'>
                  {t('Referral Program')}
                </h2>
                <p className='text-muted-foreground mt-1 text-xs'>
                  {t('Share this code or link with friends to earn rewards.')}
                </p>
              </div>
              <div className='grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]'>
                <div className='min-w-0 space-y-2'>
                  <Label
                    className='text-foreground text-sm font-medium'
                    htmlFor='affiliate-code'
                  >
                    {t('Invitation code')}
                  </Label>
                  {affiliateLoading ? (
                    <Skeleton className='h-10 w-full' />
                  ) : (
                    <div className='flex min-w-0 gap-2'>
                      <Input
                        id='affiliate-code'
                        value={affiliateCode || '—'}
                        readOnly
                        className='min-w-0 text-sm font-normal'
                      />
                      {affiliateCode && (
                        <CopyButton
                          value={affiliateCode}
                          variant='outline'
                          tooltip={t('Copy invitation code')}
                          aria-label={t('Copy invitation code')}
                        />
                      )}
                    </div>
                  )}
                </div>
                <div className='min-w-0 space-y-2'>
                  <Label
                    className='text-foreground text-sm font-medium'
                    htmlFor='affiliate-link'
                  >
                    {t('Invitation link')}
                  </Label>
                  {affiliateLoading ? (
                    <Skeleton className='h-10 w-full' />
                  ) : (
                    <div className='flex min-w-0 gap-2'>
                      <Input
                        id='affiliate-link'
                        value={affiliateLink || '—'}
                        readOnly
                        className='min-w-0 text-sm font-normal'
                      />
                      {affiliateLink && (
                        <CopyButton
                          value={affiliateLink}
                          variant='outline'
                          tooltip={t('Copy referral link')}
                          aria-label={t('Copy referral link')}
                        />
                      )}
                    </div>
                  )}
                </div>
                {!complianceConfirmed && (
                  <p className='text-muted-foreground text-xs md:col-span-2'>
                    {t(
                      'Referral reward transfer is disabled until the administrator confirms compliance terms.'
                    )}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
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
