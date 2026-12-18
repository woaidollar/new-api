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
import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { Eye, EyeOff } from 'lucide-react'
import { useState, useCallback, useMemo, lazy } from 'react'
import { useTranslation } from 'react-i18next'

import { SectionPageLayout } from '@/components/layout'
import { SuspenseFadeIn } from '@/components/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { ROLE } from '@/lib/roles'
import { useAuthStore } from '@/stores/auth-store'

import { ModelsFilter } from './components/models/models-filter-dialog'
import { OverviewDashboard } from './components/overview/overview-dashboard'
import {
  buildDefaultDashboardFilters,
  getDefaultDays,
  getSavedChartPreferences,
  getSavedGranularity,
  saveChartPreferences,
} from './lib'
import {
  type DashboardSectionId,
  DASHBOARD_DEFAULT_SECTION,
  DASHBOARD_SECTION_IDS,
} from './section-registry'
import type {
  DashboardChartPreferences,
  DashboardFilters,
  UserChartsFilters,
} from './types'

const route = getRouteApi('/_authenticated/dashboard/$section')

const LazyUserCharts = lazy(() =>
  import('./components/users/user-charts').then((m) => ({
    default: m.UserCharts,
  }))
)

const LazyFlowCharts = lazy(() =>
  import('./components/flow/flow-charts').then((m) => ({
    default: m.FlowCharts,
  }))
)

function ModelChartsFallback() {
  return (
    <div className='overflow-hidden rounded-lg border'>
      <div className='flex items-center justify-between border-b px-4 py-3 sm:px-5'>
        <Skeleton className='h-5 w-32' />
        <Skeleton className='h-8 w-72' />
      </div>
      <div className='h-96 p-2'>
        <Skeleton className='h-full w-full' />
      </div>
    </div>
  )
}

const SECTION_META: Record<DashboardSectionId, { titleKey: string }> = {
  overview: {
    titleKey: 'Overview',
  },
  models: {
    titleKey: 'Model Call Analytics',
  },
  flow: {
    titleKey: 'Flow',
  },
  users: {
    titleKey: 'User Analytics',
  },
}

export function Dashboard() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const params = route.useParams()
  const userRole = useAuthStore((state) => state.auth.user?.role)
  const isAdmin = Boolean(userRole && userRole >= ROLE.ADMIN)
  const requested = (params.section ??
    DASHBOARD_DEFAULT_SECTION) as DashboardSectionId
  const activeSection =
    requested === 'overview' || (requested === 'users' && !isAdmin)
      ? 'models'
      : requested

  const [chartPreferences, setChartPreferences] =
    useState<DashboardChartPreferences>(() => getSavedChartPreferences())
  // Keep the original rolling window fixed until reset. Changing bucket size
  // alone does not narrow the results.
  const [defaultFilters, setDefaultFilters] = useState(() =>
    buildDefaultDashboardFilters(chartPreferences)
  )
  const [modelFilters, setModelFilters] = useState(defaultFilters)
  const hasFilters =
    !!modelFilters.username ||
    modelFilters.start_timestamp?.getTime() !==
      defaultFilters.start_timestamp?.getTime() ||
    modelFilters.end_timestamp?.getTime() !==
      defaultFilters.end_timestamp?.getTime()
  const [userChartsFilters, setUserChartsFilters] = useState<UserChartsFilters>(
    () => {
      const granularity = getSavedGranularity()
      return {
        timeGranularity: granularity,
        selectedRange: getDefaultDays(granularity),
        topUserLimit: 10,
      }
    }
  )
  const [flowSensitiveVisible, setFlowSensitiveVisible] = useState(true)

  const handleFilterChange = useCallback((filters: DashboardFilters) => {
    setModelFilters(filters)
  }, [])

  const handleResetFilters = useCallback(
    (preferences = chartPreferences) => {
      const defaults = buildDefaultDashboardFilters(preferences)
      setDefaultFilters(defaults)
      setModelFilters(defaults)
    },
    [chartPreferences]
  )

  const handleChartPreferencesChange = useCallback(
    (preferences: DashboardChartPreferences) => {
      setChartPreferences(preferences)
      handleResetFilters(preferences)
      saveChartPreferences(preferences)
    },
    [handleResetFilters]
  )

  const meta = SECTION_META[activeSection]
  const visibleSections = useMemo(
    () =>
      DASHBOARD_SECTION_IDS.filter(
        (section) => section !== 'overview' && (section !== 'users' || isAdmin)
      ),
    [isAdmin]
  )
  const handleSectionChange = useCallback(
    (section: string) => {
      void navigate({
        to: '/dashboard/$section',
        params: {
          section:
            section === 'models' ? 'overview' : (section as DashboardSectionId),
        },
      })
    },
    [navigate]
  )
  const tabs = (
    <Tabs value={activeSection} onValueChange={handleSectionChange}>
      <TabsList className='workspace-section-tabs dashboard-navigation-tabs max-w-full flex-wrap justify-start group-data-horizontal/tabs:h-auto max-sm:w-full'>
        {visibleSections.map((section) => (
          <TabsTrigger key={section} value={section}>
            {t(SECTION_META[section].titleKey)}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
  if (activeSection === 'models') {
    return (
      <OverviewDashboard
        filters={modelFilters}
        hasFilters={hasFilters}
        onReset={handleResetFilters}
        onFilterChange={handleFilterChange}
        preferences={chartPreferences}
        onPreferencesChange={handleChartPreferencesChange}
        tabs={tabs}
      />
    )
  }

  if (activeSection === 'flow') {
    return (
      <SectionPageLayout contentClassName='px-4 pt-6 pb-6 sm:px-6'>
        <SectionPageLayout.Content>
          <Card
            data-card-hover='false'
            className='gap-0 overflow-hidden py-0 dark:bg-transparent'
            style={{
              fontFamily:
                '"Public Sans Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            }}
          >
            <CardHeader className='bg-card gap-3 border-b p-4'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <div>
                  <h1 className='text-foreground text-base font-semibold'>
                    {t(meta.titleKey)}
                  </h1>
                  <p className='text-muted-foreground mt-1 text-xs'>
                    {t('Shows the stages each request goes through in order')}
                  </p>
                </div>
                <div className='flex min-w-0 flex-wrap items-center gap-2'>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          variant='ghost'
                          size='icon'
                          onClick={() =>
                            setFlowSensitiveVisible((prev) => !prev)
                          }
                          aria-label={
                            flowSensitiveVisible
                              ? t('Hide sensitive data')
                              : t('Show sensitive data')
                          }
                          className='text-muted-foreground hover:text-foreground size-8'
                        />
                      }
                    >
                      {flowSensitiveVisible ? <Eye /> : <EyeOff />}
                    </TooltipTrigger>
                    <TooltipContent>
                      {flowSensitiveVisible
                        ? t('Hide sensitive data')
                        : t('Show sensitive data')}
                    </TooltipContent>
                  </Tooltip>
                  <ModelsFilter
                    preferences={chartPreferences}
                    currentFilters={modelFilters}
                    onFilterChange={handleFilterChange}
                    onReset={handleResetFilters}
                    titleKey='Flow Filters'
                    descriptionKey='Filter the traffic flow view by time range and user.'
                  />
                </div>
              </div>
              {tabs}
            </CardHeader>
            <SuspenseFadeIn fallback={<ModelChartsFallback />}>
              <LazyFlowCharts
                filters={modelFilters}
                sensitiveVisible={flowSensitiveVisible}
              />
            </SuspenseFadeIn>
          </Card>
        </SectionPageLayout.Content>
      </SectionPageLayout>
    )
  }

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>{t(meta.titleKey)}</SectionPageLayout.Title>
      <SectionPageLayout.Content>
        <div className='space-y-[25px]'>
          <div className='flex flex-wrap items-center justify-between gap-1.5 sm:gap-2'>
            {tabs}
          </div>
          {activeSection === 'users' && (
            <SuspenseFadeIn fallback={<ModelChartsFallback />}>
              <LazyUserCharts
                filters={userChartsFilters}
                onFiltersChange={setUserChartsFilters}
              />
            </SuspenseFadeIn>
          )}
        </div>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
