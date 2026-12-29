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
import { Filter, RotateCcw, Calendar, Search, ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { DateTimePicker } from '@/components/datetime-picker'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  TIME_GRANULARITY_OPTIONS,
  TIME_RANGE_PRESETS,
} from '@/features/dashboard/constants'
import {
  buildDefaultDashboardFilters,
  cleanFilters,
} from '@/features/dashboard/lib'
import type {
  DashboardChartPreferences,
  DashboardFilters,
} from '@/features/dashboard/types'
import { getRollingDateRange, type TimeGranularity } from '@/lib/time'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

import { ModelDialog } from './model-dialog'

interface ModelsFilterProps {
  preferences: DashboardChartPreferences
  // The filters currently applied to the dashboard. The dialog edits a copy of
  // these so reopening it never discards a manually picked range.
  currentFilters: DashboardFilters
  onFilterChange: (filters: DashboardFilters) => void
  onReset: () => void
  renderControls?: (dateRange: ReactNode, filter: ReactNode) => ReactNode
  titleKey?: string
  descriptionKey?: string
}

// Quick-range presets imply a sensible granularity (matching the app's
// range<->granularity pairing), so picking "7 Days" requests daily buckets
// instead of leaving the granularity on its previous value (e.g. hourly).
function granularityForRangeDays(days: number): TimeGranularity {
  if (days <= 1) return 'hour'
  if (days >= 29) return 'week'
  return 'day'
}

// Highlights the matching quick-range button when the applied range spans an
// exact preset; custom ranges leave every quick button unselected.
function detectQuickRangeDays(
  filters: DashboardFilters | undefined
): number | null {
  const start = filters?.start_timestamp
  const end = filters?.end_timestamp
  if (!start || !end) return null
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000)
  return TIME_RANGE_PRESETS.some((preset) => preset.days === days) ? days : null
}

/**
 * Section divider component for better visual organization
 */
const SectionDivider = ({ label }: { label: string }) => (
  <div className='relative'>
    <div className='absolute inset-0 flex items-center'>
      <span className='w-full border-t' />
    </div>
    <div className='relative flex justify-center text-xs uppercase'>
      <span className='bg-background text-muted-foreground px-2'>{label}</span>
    </div>
  </div>
)

export function ModelsFilter(props: ModelsFilterProps) {
  const { t } = useTranslation()
  // 使用已缓存的用户数据，避免重复调用 API
  const user = useAuthStore((state) => state.auth.user)
  const isAdmin = user?.role && user.role >= 10

  const [open, setOpen] = useState(false)
  const [filters, setFilters] = useState<DashboardFilters>(
    () =>
      props.currentFilters ?? buildDefaultDashboardFilters(props.preferences)
  )
  const [selectedRange, setSelectedRange] = useState<number | null>(() =>
    detectQuickRangeDays(props.currentFilters)
  )

  const handleOpenChange = (nextOpen: boolean) => {
    // Sync the editing state from the applied filters every time the dialog
    // opens so a previously applied manual range is preserved.
    if (nextOpen) {
      const applied =
        props.currentFilters ?? buildDefaultDashboardFilters(props.preferences)
      setFilters(applied)
      setSelectedRange(detectQuickRangeDays(applied))
    }
    setOpen(nextOpen)
  }

  const handleApply = () => {
    props.onFilterChange(
      cleanFilters(
        filters as unknown as Record<string, unknown>
      ) as typeof filters
    )
    setOpen(false)
  }

  const handleReset = () => {
    const days = props.preferences.defaultTimeRangeDays
    const { start, end } = getRollingDateRange(days)
    setFilters({
      ...buildDefaultDashboardFilters(props.preferences),
      start_timestamp: start,
      end_timestamp: end,
    })
    setSelectedRange(days)
    props.onReset()
    setOpen(false)
  }

  const handleChange = (
    field: keyof DashboardFilters,
    value: Date | string | undefined
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'start_timestamp' || field === 'end_timestamp'
        ? { rollingDays: undefined }
        : {}),
    }))
    if (field === 'start_timestamp' || field === 'end_timestamp') {
      setSelectedRange(null)
    }
  }

  const handleQuickRange = (days: number) => {
    const { start, end } = getRollingDateRange(days)

    setFilters((prev) => ({
      ...prev,
      rollingDays: days,
      start_timestamp: start,
      end_timestamp: end,
      time_granularity: granularityForRangeDays(days),
    }))
    setSelectedRange(days)
  }

  const start = props.currentFilters.start_timestamp
  const end = props.currentFilters.end_timestamp
  const dateLabel = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}`
  const rangeLabel =
    start && end
      ? `${dateLabel(start)} – ${dateLabel(end)}`
      : t('Custom Time Range')
  const quickRangeLabel = (days: number) =>
    days === 1 ? t('Last 24h') : t('Last {{days}} days', { days })
  const presetDays = detectQuickRangeDays(props.currentFilters)
  let triggerLabel = rangeLabel
  if (
    start &&
    end &&
    presetDays &&
    end.getTime() - start.getTime() === presetDays * 86_400_000 &&
    end.toDateString() === new Date().toDateString()
  ) {
    triggerLabel = quickRangeLabel(presetDays)
  }

  const dateRange = (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant='ghost'
            size='xs'
            title={rangeLabel}
            className='bg-muted/50 text-foreground min-w-0 shrink gap-1 text-xs font-normal shadow-xs'
          />
        }
      >
        <span className='truncate'>{triggerLabel}</span>
        <ChevronDown className='text-muted-foreground size-3' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-max'>
        {TIME_RANGE_PRESETS.map(({ days }) => (
          <DropdownMenuItem
            key={days}
            onClick={() => {
              const range = getRollingDateRange(days)
              props.onFilterChange({
                ...props.currentFilters,
                rollingDays: days,
                start_timestamp: range.start,
                end_timestamp: range.end,
                time_granularity: granularityForRangeDays(days),
              })
            }}
          >
            {quickRangeLabel(days)}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem onClick={() => handleOpenChange(true)}>
          {t('Custom Time Range')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
  const filter = (
    <ModelDialog
      open={open}
      onOpenChange={handleOpenChange}
      trigger={
        <Button
          variant='outline'
          size='sm'
          aria-label={t('Filter')}
          className='text-muted-foreground h-8 font-normal max-sm:size-8 sm:h-9'
        >
          <Filter className='size-4' />
          <span className='hidden sm:inline'>{t('Filter')}</span>
          {props.currentFilters.username && (
            <span className='size-1.5 rounded-full bg-blue-500' />
          )}
        </Button>
      }
      title={t(props.titleKey ?? 'Model Analytics Filters')}
      description={t(
        props.descriptionKey ??
          'Filter the model analytics view by time range and user.'
      )}
      contentClassName='sm:max-w-lg'
      bodyClassName='gap-2.5'
      footerClassName='grid grid-cols-2 gap-2 sm:flex'
      footer={
        <>
          <Button onClick={handleReset} variant='outline' type='button'>
            <RotateCcw className='size-3.5' />
            {t('Reset')}
          </Button>
          <Button onClick={handleApply} type='submit'>
            <Search className='size-3.5' />
            {t('Apply Filters')}
          </Button>
        </>
      }
    >
      {/* Quick time range selection */}
      <div className='grid gap-2'>
        <Label className='flex items-center gap-2'>
          <Calendar className='h-4 w-4' />
          {t('Quick Range')}
        </Label>
        <div className='grid grid-cols-4 gap-1.5 sm:gap-2'>
          {TIME_RANGE_PRESETS.map((range) => (
            <Button
              key={range.days}
              type='button'
              size='sm'
              variant={selectedRange === range.days ? 'default' : 'outline'}
              onClick={() => handleQuickRange(range.days)}
              className={cn(
                'px-1',
                selectedRange === range.days && 'ring-ring ring-2 ring-offset-2'
              )}
            >
              {t(range.label)}
            </Button>
          ))}
        </div>
      </div>

      <SectionDivider label={t('Custom Time Range')} />

      {/* Custom time range */}
      <div className='grid gap-2.5'>
        <div className='grid min-w-0 gap-1.5 sm:grid-cols-[6rem_minmax(0,1fr)] sm:items-center'>
          <Label htmlFor='start_timestamp'>{t('Start Time')}</Label>
          <DateTimePicker
            className='min-w-0 gap-1.5 max-sm:[&_button]:px-1.5 max-sm:[&_input]:w-24'
            value={filters.start_timestamp}
            onChange={(date) =>
              handleChange('start_timestamp', date || undefined)
            }
            placeholder={t('Select start time')}
          />
        </div>

        <div className='grid min-w-0 gap-1.5 sm:grid-cols-[6rem_minmax(0,1fr)] sm:items-center'>
          <Label htmlFor='end_timestamp'>{t('End Time')}</Label>
          <DateTimePicker
            className='min-w-0 gap-1.5 max-sm:[&_button]:px-1.5 max-sm:[&_input]:w-24'
            value={filters.end_timestamp}
            onChange={(date) =>
              handleChange('end_timestamp', date || undefined)
            }
            placeholder={t('Select end time')}
          />
        </div>
      </div>

      <div className='grid grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] gap-3 border-t pt-2.5'>
        <div className='grid content-start gap-1.5'>
          <Label htmlFor='time_granularity'>{t('Time Granularity')}</Label>
          <Select
            items={TIME_GRANULARITY_OPTIONS.map((option) => ({
              value: option.value,
              label: t(option.label),
            }))}
            value={filters.time_granularity}
            onValueChange={(value) =>
              handleChange('time_granularity', value as TimeGranularity)
            }
          >
            <SelectTrigger id='time_granularity'>
              <SelectValue placeholder={t('Select time granularity')} />
            </SelectTrigger>
            <SelectContent
              alignItemWithTrigger={false}
              className='[&_[data-slot=select-item]]:text-xs [&_[data-slot=select-item]]:font-normal'
            >
              <SelectGroup>
                {TIME_GRANULARITY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {t(option.label)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {/* Admin-only fields */}
        {isAdmin && (
          <div className='grid min-w-0 content-start gap-1.5'>
            <Label className='flex-wrap gap-1' htmlFor='username'>
              {t('Username')}
              <span className='text-muted-foreground text-[11px]'>
                ({t('Admin Only')})
              </span>
            </Label>
            <Input
              id='username'
              placeholder={t('Filter by username')}
              value={filters.username}
              onChange={(e) => handleChange('username', e.target.value)}
            />
          </div>
        )}
      </div>
    </ModelDialog>
  )
  return props.renderControls ? props.renderControls(dateRange, filter) : filter
}
