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
import { AreaChart, BarChart3 } from 'lucide-react'
import { lazy, memo, Suspense, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { toIntlLocale } from '@/i18n/languages'
import { formatCompactNumber, formatNumber, formatQuota } from '@/lib/format'
import type { TimeGranularity } from '@/lib/time'
import { cn } from '@/lib/utils'

import {
  CONSUMPTION_DISTRIBUTION_CHART_OPTIONS,
  MODEL_ANALYTICS_CHART_OPTIONS,
  TIME_GRANULARITY_OPTIONS,
} from '../../constants'
import { calculateDashboardStats, safeDivide } from '../../lib/stats'
import type {
  DashboardChartPreferences,
  QuotaDataItem,
  FlowMetric,
} from '../../types'
import { UsageEmptyState } from './usage-empty-state'

const ModelCharts = lazy(() =>
  import('./model-charts').then((m) => ({ default: memo(m.ModelCharts) }))
)

interface UsagePanelProps {
  data: QuotaDataItem[]
  ranking: [string, number][]
  preferences: DashboardChartPreferences
  countProgress?: number
  barEntrance?: 'pending' | number
  minutes: number
  granularity: TimeGranularity
  onGranularityChange?: (value: TimeGranularity) => void
  loading?: boolean
  error?: boolean
  onClearFilters?: () => void
  onRetry?: () => void
}

const choiceClass =
  'text-muted-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm rounded-md px-2 py-1 text-xs hover:text-foreground sm:px-3'

export function UsagePanel({
  data,
  ranking,
  preferences,
  countProgress = 1,
  barEntrance,
  minutes,
  granularity,
  onGranularityChange,
  loading,
  error,
  onClearFilters,
  onRetry,
}: UsagePanelProps) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [metric, setMetric] = useState<FlowMetric>('quota')
  const [distribution, setDistribution] = useState(
    preferences.consumptionDistributionChart
  )
  const [analytics, setAnalytics] = useState(preferences.modelAnalyticsChart)
  const stats = useMemo(() => calculateDashboardStats(data), [data])
  const metrics = [
    { key: 'quota', label: t('Amount spent'), value: stats.totalQuota },
    { key: 'requests', label: t('Requests'), value: stats.totalCount },
    { key: 'tokens', label: t('Token usage'), value: stats.totalTokens },
  ] as const
  const secondary = [
    { label: t('Cache Read'), value: stats.totalCacheReadTokens },
    { label: t('Cache Write'), value: stats.totalCacheCreationTokens },
    {
      label: t('Average RPM'),
      isRate: true,
      value: safeDivide(stats.totalCount, minutes),
    },
    {
      label: t('Average TPM'),
      isRate: true,
      value: safeDivide(stats.totalTokens, minutes),
    },
  ]
  const renderValue = (target: number, isQuota = false, isRate = false) => {
    if (loading) return <Skeleton className='mt-1 h-5 w-3/4' />
    if (error) return '—'
    const scaled = target * countProgress
    const value = isRate || countProgress === 1 ? scaled : Math.round(scaled)
    if (isQuota) return formatQuota(value)
    const full = formatNumber(value, locale)
    return (
      <span title={full}>
        {value >= 100000 ? formatCompactNumber(value, locale) : full}
      </span>
    )
  }
  const trend = metric !== 'requests' || analytics === 'trend'
  return (
    <section className='bg-card flex grow flex-col overflow-hidden rounded-xl border dark:bg-transparent'>
      <div className='grid grid-cols-3 border-b px-1 sm:px-3'>
        {metrics.map(({ key, label, value }) => (
          <button
            type='button'
            key={key}
            aria-pressed={key === metric}
            onClick={() => setMetric(key)}
            className='hover:bg-muted/30 relative min-w-0 py-3 text-start after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] aria-pressed:after:bg-[#1585ff] sm:py-5 [&+button>div]:border-l'
          >
            <div className='px-2.5 sm:px-5'>
              <div className='text-muted-foreground text-xs sm:text-sm'>
                {label}
              </div>
              <div className='mt-1 text-lg leading-tight font-semibold tracking-tight wrap-anywhere tabular-nums sm:text-2xl'>
                {renderValue(value, key === 'quota')}
              </div>
            </div>
          </button>
        ))}
      </div>
      {/* Without the time selector, keep the tallest control row in the grid
          so switching to tokens never changes the preview height. */}
      <div
        className={cn(
          'items-center gap-2 px-3 pt-3 sm:px-5 sm:pt-4',
          onGranularityChange
            ? 'flex flex-wrap justify-between'
            : 'grid grid-cols-1 justify-items-start'
        )}
      >
        {metric === 'quota' && (
          <div className='bg-muted col-start-1 row-start-1 flex rounded-lg p-0.5'>
            {CONSUMPTION_DISTRIBUTION_CHART_OPTIONS.map(
              ({ labelKey, value }) => {
                const Icon = value === 'bar' ? BarChart3 : AreaChart
                return (
                  <button
                    type='button'
                    className={choiceClass}
                    key={value}
                    aria-label={t(labelKey)}
                    title={t(labelKey)}
                    aria-pressed={distribution === value}
                    onClick={() => setDistribution(value)}
                  >
                    <Icon className='size-4' />
                  </button>
                )
              }
            )}
          </div>
        )}
        {(metric === 'requests' || !onGranularityChange) && (
          <div
            className={cn(
              'bg-muted col-start-1 row-start-1 flex flex-wrap rounded-lg p-0.5',
              metric !== 'requests' && 'invisible'
            )}
          >
            {MODEL_ANALYTICS_CHART_OPTIONS.map(({ labelKey, value }) => (
              <button
                type='button'
                key={value}
                className={choiceClass}
                aria-pressed={analytics === value}
                onClick={() => setAnalytics(value)}
              >
                {t(labelKey)}
              </button>
            ))}
          </div>
        )}
        {trend && onGranularityChange && (
          <div className='bg-muted ml-auto flex rounded-lg p-0.5'>
            {TIME_GRANULARITY_OPTIONS.map(({ label, value }) => (
              <button
                type='button'
                className={choiceClass}
                key={value}
                aria-pressed={granularity === value}
                onClick={() => onGranularityChange(value)}
              >
                {t(value === 'week' ? 'Weekly' : label)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className='h-[230px] min-h-0 min-w-0 grow px-1 has-[.dashboard-empty-art]:min-h-min sm:h-[350px] sm:px-3 2xl:h-[395px]'>
        {loading && <Skeleton className='size-full' />}
        {!loading && !error && !data.length && (
          <UsageEmptyState metric={metric} onClearFilters={onClearFilters} />
        )}
        {!loading && error && (
          <div className='text-muted-foreground flex h-full flex-col items-center justify-center gap-3 text-sm'>
            {t('Failed to load')}
            {onRetry && (
              <Button variant='outline' size='sm' onClick={onRetry}>
                {t('Retry')}
              </Button>
            )}
          </div>
        )}
        {!loading && !error && data.length > 0 && (
          <Suspense fallback={<Skeleton className='size-full' />}>
            <ModelCharts
              data={data}
              ranking={ranking}
              metric={metric}
              timeGranularity={granularity}
              distribution={distribution}
              barEntrance={barEntrance}
              analytics={analytics}
            />
          </Suspense>
        )}
      </div>
      <dl className='mx-2 grid grid-cols-4 divide-x border-t py-3 sm:mx-5 sm:py-5'>
        {secondary.map(({ label, value, isRate }) => (
          <div key={label} className='min-w-0 px-1.5 sm:px-4'>
            <dt className='text-muted-foreground text-[11px] sm:text-sm'>
              {label}
            </dt>
            <dd className='mt-1 text-base leading-tight font-medium tracking-tight wrap-anywhere tabular-nums sm:text-xl'>
              {renderValue(value, false, isRate)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
