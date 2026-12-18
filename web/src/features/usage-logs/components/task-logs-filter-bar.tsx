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
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, getRouteApi } from '@tanstack/react-router'
import type { Table } from '@tanstack/react-table'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { buildSearchParams } from '../lib/filter'
import { getDefaultTimeRange } from '../lib/utils'
import type { DrawingLogFilters, LogCategory, TaskLogFilters } from '../types'
import { CompactDateTimeRangePicker } from './compact-date-time-range-picker'
import {
  LogsFilterField,
  LogsFilterInput,
  LogsFilterToolbar,
} from './logs-filter-toolbar'
import { useLogsViewScope } from './usage-logs-provider'

const route = getRouteApi('/_authenticated/usage-logs/$section')

type TaskLikeLogCategory = Extract<LogCategory, 'drawing' | 'task'>
type TaskLogsFilters = DrawingLogFilters | TaskLogFilters

interface TaskLogsFilterBarProps<TData> {
  table: Table<TData>
  logCategory: TaskLikeLogCategory
  hasData: boolean
  navigation?: React.ReactNode
}

function getFilterValue(
  filters: TaskLogsFilters,
  logCategory: TaskLikeLogCategory
): string {
  if (logCategory === 'drawing') {
    return (filters as DrawingLogFilters).mjId || ''
  }
  return (filters as TaskLogFilters).taskId || ''
}

function setFilterValue(
  filters: TaskLogsFilters,
  logCategory: TaskLikeLogCategory,
  value: string
): TaskLogsFilters {
  if (logCategory === 'drawing') {
    return { ...filters, mjId: value }
  }
  return { ...filters, taskId: value }
}

export function TaskLogsFilterBar<TData>(props: TaskLogsFilterBarProps<TData>) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const searchParams = route.useSearch()
  const { isAdminView: isAdmin } = useLogsViewScope()
  const [filters, setFilters] = useState<TaskLogsFilters>(() => {
    const { start, end } = getDefaultTimeRange()
    return { startTime: start, endTime: end }
  })
  const filtersRef = useRef(filters)
  const autoApplyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const { start, end } = getDefaultTimeRange()
    const baseFilters = {
      startTime: searchParams.startTime
        ? new Date(searchParams.startTime)
        : start,
      endTime: searchParams.endTime ? new Date(searchParams.endTime) : end,
      ...(searchParams.channel
        ? { channel: String(searchParams.channel) }
        : {}),
    }
    const next: TaskLogsFilters =
      props.logCategory === 'drawing'
        ? {
            ...baseFilters,
            ...(searchParams.filter ? { mjId: searchParams.filter } : {}),
          }
        : {
            ...baseFilters,
            ...(searchParams.filter ? { taskId: searchParams.filter } : {}),
          }

    filtersRef.current = next
    setFilters(next)
  }, [
    props.logCategory,
    searchParams.startTime,
    searchParams.endTime,
    searchParams.channel,
    searchParams.filter,
  ])

  useEffect(
    () => () => {
      if (autoApplyTimer.current) clearTimeout(autoApplyTimer.current)
    },
    []
  )

  const scheduleAutoApply = useCallback(
    (nextFilters: TaskLogsFilters) => {
      if (autoApplyTimer.current) clearTimeout(autoApplyTimer.current)

      autoApplyTimer.current = setTimeout(() => {
        const filterParams = buildSearchParams(nextFilters, props.logCategory)
        navigate({
          to: '/usage-logs/$section',
          params: { section: props.logCategory },
          search: { ...filterParams, page: 1 },
        })
        queryClient.invalidateQueries({ queryKey: ['logs'] })
        autoApplyTimer.current = null
      }, 300)
    },
    [navigate, props.logCategory, queryClient]
  )

  const handleChange = useCallback(
    (field: keyof TaskLogsFilters, value: Date | string | undefined) => {
      const nextFilters = { ...filtersRef.current, [field]: value }
      filtersRef.current = nextFilters
      setFilters(nextFilters)
      scheduleAutoApply(nextFilters)
    },
    [scheduleAutoApply]
  )

  const handleReset = useCallback(() => {
    const { start, end } = getDefaultTimeRange()
    const resetFilters: TaskLogsFilters = { startTime: start, endTime: end }
    if (autoApplyTimer.current) clearTimeout(autoApplyTimer.current)
    autoApplyTimer.current = null
    filtersRef.current = resetFilters
    setFilters(resetFilters)

    navigate({
      to: '/usage-logs/$section',
      params: { section: props.logCategory },
      search: { page: 1, pageSize: searchParams.pageSize },
    })
    queryClient.invalidateQueries({ queryKey: ['logs'] })
  }, [navigate, props.logCategory, queryClient, searchParams.pageSize])

  const handleFilterChange = useCallback(
    (value: string) => {
      const nextFilters = setFilterValue(
        filtersRef.current,
        props.logCategory,
        value
      )
      filtersRef.current = nextFilters
      setFilters(nextFilters)
      scheduleAutoApply(nextFilters)
    },
    [props.logCategory, scheduleAutoApply]
  )

  const filterValue = getFilterValue(filters, props.logCategory)
  const placeholder =
    props.logCategory === 'drawing'
      ? t('Filter by MjProxy task ID')
      : t('Filter by task ID')
  const hasAdditionalFilters = !!filterValue || !!filters.channel
  const dateRangeFilter = (
    <LogsFilterField className='!max-w-[min(100%,26rem)] !min-w-0 !flex-[1_1_25rem] !basis-[25rem]'>
      <CompactDateTimeRangePicker
        start={filters.startTime}
        end={filters.endTime}
        onChange={({ start, end }) => {
          handleChange('startTime', start)
          handleChange('endTime', end)
        }}
      />
    </LogsFilterField>
  )
  const taskIdFilter = (
    <LogsFilterField className='!max-w-[18rem] !flex-[1_1_14rem] !basis-[14rem]'>
      <LogsFilterInput
        aria-label={t('Task ID')}
        placeholder={placeholder}
        value={filterValue}
        onChange={(e) => handleFilterChange(e.target.value)}
      />
    </LogsFilterField>
  )
  const channelFilter = isAdmin ? (
    <LogsFilterField className='!max-w-[22rem] !flex-[1_1_14rem] !basis-[14rem]'>
      <LogsFilterInput
        placeholder={t('Channel ID')}
        value={filters.channel || ''}
        onChange={(e) => handleChange('channel', e.target.value)}
      />
    </LogsFilterField>
  ) : null

  return (
    <div className='dark:bg-card flex flex-col gap-3 border-b px-4 py-3'>
      {props.navigation}
      <LogsFilterToolbar
        table={props.table}
        primaryFilters={
          <>
            {dateRangeFilter}
            {taskIdFilter}
            {channelFilter}
          </>
        }
        hasActiveFilters={hasAdditionalFilters}
        onSearch={() => undefined}
        onReset={handleReset}
        singleRow
        hideResetButton
        hideViewOptions={!props.hasData}
        hideSearchButton
        hideViewOptionsOnMobile
        viewOptionsAlignEnd
        viewOptionsLabel={t('Options')}
        viewOptionsTriggerClassName='font-normal text-muted-foreground'
        viewOptionsItemClassName='font-normal text-muted-foreground'
        className='task-like-log-filter-toolbar rounded-none border-0 bg-transparent p-0 shadow-none'
      />
    </div>
  )
}
