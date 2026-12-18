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
import {
  Activity,
  Bell,
  ChartBarDecreasing,
  ChevronRight,
  CircleHelp,
  CodeXml,
} from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { SectionPageLayout } from '@/components/layout'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { CheckinCalendarCard } from '@/features/profile/components/checkin-calendar-card'
import { formatNumber, formatQuota } from '@/lib/format'
import { ROLE } from '@/lib/roles'
import { requireServerSuccess } from '@/lib/server-error-message'
import { computeTimeRange } from '@/lib/time'
import { useAuthStore } from '@/stores/auth-store'

import { getUserQuotaDates } from '../../api'
import { USAGE_COLORS } from '../../constants'
import { useDashboardContentVisibility } from '../../hooks/use-status-data'
import { buildQueryParams, getDefaultDays } from '../../lib/filters'
import type {
  DashboardChartPreferences,
  DashboardFilters,
  QuotaDataItem,
} from '../../types'
import { UsagePanel } from '../models/log-stat-cards'
import { ModelsChartPreferences } from '../models/models-chart-preferences'
import { ModelsFilter } from '../models/models-filter-dialog'
import { RankingEmptyState } from '../models/usage-empty-state'
import { AnnouncementsPanel } from './announcements-panel'
import { ApiInfoPanel } from './api-info-panel'
import { FAQPanel } from './faq-panel'
import { PerformanceHealthPanel } from './performance-health-panel'
import { SummaryCards } from './summary-cards'
import { UptimePanel } from './uptime-panel'

interface OverviewProps {
  filters: DashboardFilters
  preferences: DashboardChartPreferences
  hasFilters: boolean
  onReset: () => void
  onFilterChange: (filters: DashboardFilters) => void
  onPreferencesChange: (preferences: DashboardChartPreferences) => void
  tabs: ReactNode
}

const emptyRows: QuotaDataItem[] = []

export function OverviewDashboard({
  filters,
  preferences,
  onFilterChange,
  hasFilters,
  onReset,
  onPreferencesChange,
  tabs,
}: OverviewProps) {
  const { t } = useTranslation()
  const visible = useDashboardContentVisibility()
  const user = useAuthStore((state) => state.auth.user)
  const isAdmin = (user?.role ?? 0) >= ROLE.ADMIN
  const params = useMemo(
    () =>
      buildQueryParams(
        computeTimeRange(
          getDefaultDays(filters.time_granularity),
          filters.start_timestamp,
          filters.end_timestamp
        ),
        filters
      ),
    [filters]
  )
  const usage = useQuery({
    queryKey: ['dashboard', 'usage', user?.id, isAdmin, params],
    queryFn: async () =>
      requireServerSuccess(await getUserQuotaDates(params, isAdmin)).data ?? [],
    enabled: !!user,
    staleTime: 60000,
    retry: false,
  })
  const rows = usage.data ?? emptyRows
  const ranking = useMemo(() => {
    const totals = new Map<string, number>()
    for (const row of rows) {
      const model = row.model_name || 'Unknown'
      totals.set(model, (totals.get(model) ?? 0) + (Number(row.quota) || 0))
    }
    return [...totals].sort((a, b) => b[1] - a[1])
  }, [rows])

  return (
    <SectionPageLayout contentClassName='p-3 sm:p-[25px] xl:grid xl:min-h-full'>
      <SectionPageLayout.Content>
        <div
          data-slot='overview-panels'
          className='@container/overview flex min-w-0 flex-col xl:grid xl:grid-cols-1'
        >
          <div className='grid min-w-0 gap-3 sm:gap-5 @[56rem]/overview:grid-cols-[minmax(0,1fr)_clamp(19rem,29%,23rem)] @[56rem]/overview:grid-rows-[auto_1fr]'>
            <div className='@container/main grid min-w-0'>
              <header className='bg-card grid min-w-0 shrink-0 grid-cols-2 overflow-hidden rounded-xl border @[56rem]/overview:@[40rem]/main:grid-cols-[minmax(0,1fr)_clamp(16rem,calc(100%_-_24rem),52%)] dark:bg-transparent'>
                <div className='contents min-w-0 flex-col justify-between gap-4 px-5 py-4 @[40rem]/main:flex'>
                  <ModelsFilter
                    preferences={preferences}
                    currentFilters={filters}
                    onFilterChange={onFilterChange}
                    onReset={onReset}
                    renderControls={(dateRange, filter) => (
                      <>
                        <div className='min-w-0 @max-[40rem]/main:self-center @max-[40rem]/main:p-3'>
                          <div className='flex flex-wrap items-center gap-2'>
                            <h2 className='text-foreground shrink-0 text-base font-semibold'>
                              {t('Dashboard')}
                            </h2>
                            {dateRange}
                          </div>
                          {user?.username && (
                            <p
                              className='text-muted-foreground mt-2 truncate text-xs'
                              title={user.username}
                            >
                              {t('Welcome, {{username}}', {
                                username: user.username,
                              })}
                            </p>
                          )}
                        </div>
                        <div className='col-span-full row-start-2 flex flex-wrap items-center justify-between gap-2 @max-[40rem]/main:border-t @max-[40rem]/main:px-3 @max-[40rem]/main:py-2.5'>
                          <div className='max-w-full min-w-0'>{tabs}</div>
                          <div className='ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2'>
                            {filter}
                            <ModelsChartPreferences
                              preferences={preferences}
                              onPreferencesChange={onPreferencesChange}
                            />
                          </div>
                        </div>
                      </>
                    )}
                  />
                </div>
                <SummaryCards />
              </header>
            </div>
            <div className='flex min-w-0 flex-col gap-3 sm:gap-5'>
              <UsagePanel
                key={
                  preferences.consumptionDistributionChart +
                  preferences.modelAnalyticsChart
                }
                data={rows}
                ranking={ranking}
                preferences={preferences}
                minutes={(params.end_timestamp - params.start_timestamp) / 60}
                granularity={
                  filters.time_granularity ?? preferences.defaultTimeGranularity
                }
                onGranularityChange={(time_granularity) =>
                  onFilterChange({ ...filters, time_granularity })
                }
                onClearFilters={hasFilters ? onReset : undefined}
                loading={usage.isPending}
                error={usage.isError}
                onRetry={() => void usage.refetch()}
              />
              {isAdmin && <PerformanceHealthPanel />}
            </div>
            <aside className='flex min-w-0 flex-col gap-3 sm:gap-5 @[56rem]/overview:col-start-2 @[56rem]/overview:row-[1/3] @[56rem]/overview:grid @[56rem]/overview:grid-rows-subgrid'>
              {visible.checkin && user && (
                <CheckinCalendarCard key={user.id} userId={user.id} />
              )}
              <div className='flex min-w-0 flex-col gap-3 sm:gap-5 @max-[56rem]/overview:contents @[56rem]/overview:only:row-span-2'>
                <ModelRanking
                  filtered={hasFilters}
                  ranking={ranking}
                  loading={usage.isPending}
                  error={usage.isError}
                />
                <DashboardLinks visible={visible} />
              </div>
            </aside>
          </div>
        </div>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}

function ModelRanking({
  filtered,
  ranking,
  loading,
  error,
}: {
  filtered: boolean
  ranking: [string, number][]
  loading: boolean
  error: boolean
}) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const total = ranking.reduce((sum, [, quota]) => sum + quota, 0)
  return (
    <section className='bg-card min-w-0 rounded-xl border p-4 sm:p-5 @max-[56rem]/overview:order-first dark:bg-transparent'>
      <div className='flex items-center justify-between gap-2'>
        <h3 className='flex items-center gap-2 text-sm font-semibold'>
          <ChartBarDecreasing aria-hidden className='size-[18px]' />
          {t('Model spending ranking')}
        </h3>
        {ranking.length > 3 && (
          <button
            type='button'
            aria-expanded={expanded}
            className='text-muted-foreground hover:text-foreground text-xs'
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? t('Collapse') : t('Expand')}
          </button>
        )}
      </div>
      {loading && <Skeleton className='mt-5 h-24' />}
      {!loading && error && (
        <p className='text-muted-foreground py-9 text-center text-sm'>
          {t('Failed to load')}
        </p>
      )}
      {!loading && !error && !ranking.length && (
        <RankingEmptyState filtered={filtered} />
      )}
      {!loading && !error && ranking.length > 0 && (
        <ol className='mt-4 max-h-96 space-y-4 overflow-y-auto sm:mt-6 sm:space-y-6'>
          {ranking
            .slice(0, expanded ? undefined : 3)
            .map(([model, quota], index) => {
              const share = total > 0 ? (quota / total) * 100 : 0
              return (
                <li key={model} title={`${model} · ${formatQuota(quota)}`}>
                  <div className='mb-2 flex justify-between gap-2 text-sm tabular-nums'>
                    <span className='truncate'>{model}</span>
                    <span>{formatNumber(share)}%</span>
                  </div>
                  <div className='bg-muted h-2 overflow-hidden rounded-full sm:h-2.5'>
                    <div
                      className='h-full rounded-full'
                      style={{
                        width: `${share}%`,
                        backgroundColor:
                          USAGE_COLORS[index % USAGE_COLORS.length],
                      }}
                    />
                  </div>
                </li>
              )
            })}
        </ol>
      )}
    </section>
  )
}

function DashboardLinks({
  visible,
}: {
  visible: ReturnType<typeof useDashboardContentVisibility>
}) {
  const { t } = useTranslation()
  const links = [
    {
      enabled: visible.faq,
      label: t('FAQ'),
      icon: CircleHelp,
      Panel: FAQPanel,
    },
    {
      enabled: visible.uptimeKuma,
      label: t('Service status'),
      icon: Activity,
      Panel: UptimePanel,
    },
  ].filter((item) => item.enabled)
  if (!visible.apiInfo && !visible.announcements && !links.length) return null
  return (
    <div className='bg-card min-w-0 divide-y rounded-xl border px-4 sm:px-5 dark:bg-transparent'>
      {visible.apiInfo && (
        <section className='py-4'>
          <h3 className='mb-2 flex items-center gap-2 text-sm font-semibold'>
            <CodeXml aria-hidden className='size-[18px]' />
            {t('API endpoints')}
          </h3>
          <ApiInfoPanel />
        </section>
      )}
      {visible.announcements && (
        <section className='py-4'>
          <h3 className='mb-2 flex items-center gap-2 text-sm font-semibold'>
            <Bell aria-hidden className='size-[18px]' />
            {t('System Announcements')}
          </h3>
          <AnnouncementsPanel />
        </section>
      )}
      {links.map(({ label, icon: Icon, Panel }) => (
        <Dialog key={label}>
          <DialogTrigger className='hover:text-primary flex w-full items-center gap-3 py-4 text-start text-sm sm:py-5'>
            <Icon className='size-[18px]' />
            {label}
            <ChevronRight className='text-muted-foreground ml-auto size-4' />
          </DialogTrigger>
          <DialogContent className='block rounded-2xl p-0 sm:max-w-[35rem] [&>[data-slot=dialog-close]]:top-3 [&>[data-slot=dialog-close]]:right-3'>
            <Panel />
          </DialogContent>
        </Dialog>
      ))}
    </div>
  )
}
