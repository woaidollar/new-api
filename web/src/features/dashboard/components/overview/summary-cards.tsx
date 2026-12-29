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
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { useLiveUsage } from '@/features/dashboard/hooks/use-live-usage'
import { api } from '@/lib/api'
import { formatNumber, formatQuota } from '@/lib/format'
import { requireServerSuccess } from '@/lib/server-error-message'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

function getRunwayDays(
  remainQuota: number,
  recentUsage: number
): number | null {
  if (remainQuota <= 0 || recentUsage <= 0) return null
  const days = remainQuota / recentUsage
  if (!Number.isFinite(days)) return null
  return days
}

export function SummaryCards({ ready }: { ready: boolean }) {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.auth.user)

  const walletQuery = useQuery({
    queryKey: ['dashboard', 'live', user?.id, 'wallet'],
    queryFn: async ({ signal }) => {
      const response = await api.get<{
        success: boolean
        data: { id: number; quota: number; used_quota: number }
      }>('/api/user/self', {
        params: { wallet_only: 1 },
        signal,
        disableDuplicate: true,
      })
      const wallet = requireServerSuccess(response.data).data
      if (wallet.id !== user?.id) throw new Error('Invalid dashboard user')
      return { quota: wallet.quota, used_quota: wallet.used_quota }
    },
    enabled: ready && !!user,
    retry: false,
  })
  const remainQuota = Number(walletQuery.data?.quota ?? user?.quota ?? 0)
  const usedQuota = Number(
    walletQuery.data?.used_quota ?? user?.used_quota ?? 0
  )

  const recentUsageQuery = useLiveUsage(ready ? user?.id : undefined, {
    rollingDays: 1,
    time_granularity: 'hour',
  })

  const recentUsage = useMemo(
    () =>
      (recentUsageQuery.data?.rows ?? []).reduce(
        (total, item) => total + (Number(item.quota) || 0),
        0
      ),
    [recentUsageQuery.data?.rows]
  )

  const runwayDays = getRunwayDays(remainQuota, recentUsage)

  let runwayDisplay: string
  if (runwayDays !== null) {
    if (runwayDays < 1) {
      runwayDisplay = t('Less than 1 day left')
    } else if (runwayDays > 999) {
      runwayDisplay = `999+ ${t('days')}`
    } else {
      runwayDisplay = `~${formatNumber(Math.floor(runwayDays))} ${t('days')}`
    }
  } else if (remainQuota <= 0) {
    runwayDisplay = t('Balance depleted')
  } else {
    runwayDisplay = t('No recent usage')
  }

  const usageAvailable = !!recentUsageQuery.data
  return (
    <section className='@container/wallet col-start-2 row-start-1 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-1.5 border-s border-blue-100 bg-linear-to-br from-blue-50/40 to-blue-100/65 p-2.5 @[40rem]/main:gap-2 @[40rem]/main:px-4 @[40rem]/main:py-3 @[50rem]/main:gap-4 @[50rem]/main:px-5 dark:border-blue-900/60 dark:from-blue-950/20 dark:to-blue-900/30'>
      <div className='col-span-full flex items-center justify-between gap-1 @max-[14rem]/wallet:contents'>
        <h3 className='text-sm font-semibold @max-[14rem]/wallet:sr-only'>
          {t('Personal wallet')}
        </h3>
        <Link
          to='/wallet'
          aria-label={t('Go to wallet')}
          className='inline-flex shrink-0 items-center gap-1 rounded text-xs font-medium text-blue-600 hover:underline focus-visible:ring-2 @max-[14rem]/wallet:col-start-2 @max-[14rem]/wallet:row-start-1 dark:text-blue-400'
        >
          <span className='hidden @[14rem]/wallet:inline'>
            {t('Go to wallet')}
          </span>
          <ArrowRight aria-hidden className='size-4 rtl:rotate-180' />
        </Link>
      </div>
      <div className='col-span-full grid min-w-0 gap-1.5 @max-[14rem]/wallet:contents @[14rem]/wallet:gap-2 @[23rem]/wallet:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @[23rem]/wallet:items-center'>
        <div className='flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 @[23rem]/wallet:flex-col @[23rem]/wallet:gap-1'>
          <span className='text-muted-foreground text-xs @max-[14rem]/wallet:sr-only'>
            {t('Remaining CNY balance', {
              defaultValue: t('Available Balance'),
            })}
          </span>
          <span className='text-base leading-tight font-semibold tracking-tight wrap-anywhere text-blue-600 tabular-nums @[14rem]/wallet:text-2xl @[28rem]/wallet:text-3xl dark:text-blue-400'>
            {formatQuota(remainQuota)}
          </span>
        </div>
        <dl className='grid min-w-0 gap-1 border-t border-blue-200/60 pt-1.5 text-xs @max-[14rem]/wallet:col-span-full @[14rem]/wallet:pt-2 @[23rem]/wallet:gap-2 @[23rem]/wallet:border-s @[23rem]/wallet:border-t-0 @[23rem]/wallet:ps-4 @[23rem]/wallet:pt-0 dark:border-blue-900/70'>
          <div className='flex flex-wrap justify-between gap-x-1'>
            <dt className='text-muted-foreground'>{t('Historical Usage')}</dt>
            <dd className='font-normal wrap-anywhere tabular-nums'>
              {formatQuota(usedQuota)}
            </dd>
          </div>
          <div className='flex flex-wrap justify-between gap-x-1'>
            <dt className='text-muted-foreground'>
              <span className='hidden @[14rem]/wallet:inline'>
                {t('Last 24h usage')}
              </span>
              <span className='@[14rem]/wallet:hidden'>{t('Last 24h')}</span>
            </dt>
            <dd className='font-normal wrap-anywhere tabular-nums'>
              {usageAvailable ? formatQuota(recentUsage) : '—'}
            </dd>
          </div>
          <div className='flex flex-wrap justify-between gap-x-1'>
            <dt className='text-muted-foreground'>
              {t('Estimated time left')}
            </dt>
            <dd
              className={cn(
                'font-normal wrap-anywhere tabular-nums',
                remainQuota <= 0 && 'text-destructive',
                runwayDays !== null && runwayDays < 3 && 'text-warning'
              )}
            >
              {usageAvailable ? runwayDisplay : '—'}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
