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
import type { Table } from '@tanstack/react-table'
import { ChevronDown, Filter, Loader2, Search } from 'lucide-react'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import {
  DataTableMobileFilterPanel,
  DataTableViewOptions,
} from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { useMediaQuery } from '@/hooks'
import { cn } from '@/lib/utils'

interface LogsFilterToolbarProps<TData> {
  table: Table<TData>
  primaryFilters: ReactNode
  advancedFilters?: ReactNode
  compactMobile?: boolean
  inlineMobile?: boolean
  mobilePinnedFilters?: ReactNode
  mobileFilters?: ReactNode
  mobileFilterCount?: number
  stats?: ReactNode
  actionStart?: ReactNode
  actionEnd?: ReactNode
  hasActiveFilters: boolean
  hasAdvancedActiveFilters?: boolean
  advancedFilterCount?: number
  searchLoading?: boolean
  searchDisabled?: boolean
  filterGridClassName?: string
  statsRowClassName?: string
  showAdvancedToggle?: boolean
  showMobileCollapseToggle?: boolean
  singleRow?: boolean
  groupPrimaryFilters?: boolean
  collapsibleLayout?: boolean
  compactSummary?: ReactNode
  compactTrailingFilter?: ReactNode
  iconSearch?: boolean
  hideResetButton?: boolean
  hideResetOnMobile?: boolean
  hideSearchButton?: boolean
  hideViewOptions?: boolean
  hideViewOptionsOnMobile?: boolean
  viewOptionsAlignEnd?: boolean
  viewOptionsLabel?: string
  resetButtonClassName?: string
  searchButtonClassName?: string
  viewOptionsTriggerClassName?: string
  viewOptionsItemClassName?: string
  onReset: () => void
  onSearch: () => void
  className?: string
}

interface LogsFilterFieldProps {
  children: ReactNode
  wide?: boolean
  className?: string
}

export function LogsFilterField(props: LogsFilterFieldProps) {
  return (
    <div
      data-slot='logs-filter-field'
      className={cn(
        'min-w-0 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:text-sm [&_[data-slot=select-value]]:leading-5',
        props.wide && 'sm:col-span-2',
        props.className
      )}
    >
      {props.children}
    </div>
  )
}

export function LogsFilterInput(props: ComponentProps<typeof Input>) {
  return (
    <Input
      {...props}
      autoComplete='off'
      className={cn('h-8 min-w-0 text-sm leading-5', props.className)}
    />
  )
}

export function LogsFilterToolbar<TData>(props: LogsFilterToolbarProps<TData>) {
  const { t } = useTranslation()
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [responsiveFiltersOpen, setResponsiveFiltersOpen] = useState(false)
  const isMobile = useMediaQuery('(max-width: 640px)')

  const hasAdvancedFilters = props.advancedFilters != null
  const activeAdvancedCount =
    props.advancedFilterCount ?? (props.hasAdvancedActiveFilters ? 1 : 0)
  const activeMobileFilterCount = props.mobileFilterCount ?? activeAdvancedCount
  const useCompactLayout = props.collapsibleLayout

  const handleMobileReset = () => {
    props.onReset()
    setMobileFiltersOpen(false)
  }

  const handleMobileSearch = () => {
    props.onSearch()
    setMobileFiltersOpen(false)
  }

  const advancedToggle =
    hasAdvancedFilters && props.showAdvancedToggle !== false ? (
      <Button
        type='button'
        variant='ghost'
        onClick={() => setAdvancedOpen((open) => !open)}
        aria-expanded={advancedOpen}
        className={cn(
          'text-muted-foreground hover:text-foreground gap-1 px-2',
          props.hasAdvancedActiveFilters &&
            !advancedOpen &&
            'text-primary hover:text-primary'
        )}
      >
        {advancedOpen ? t('Collapse') : t('Expand')}
        {activeAdvancedCount > 0 && (
          <Badge className='ml-0.5 size-5 justify-center p-0 text-[10px]'>
            {activeAdvancedCount}
          </Badge>
        )}
        <ChevronDown
          className={cn(
            'size-3.5 transition-transform duration-200',
            advancedOpen && 'rotate-180'
          )}
        />
      </Button>
    ) : null

  const searchButton = props.hideSearchButton ? null : (
    <Button
      type='button'
      onClick={props.onSearch}
      aria-busy={props.searchLoading}
      disabled={props.searchLoading || props.searchDisabled}
      className={cn(
        props.searchButtonClassName,
        props.groupPrimaryFilters && 'justify-self-start'
      )}
    >
      {props.searchLoading && <Loader2 className='animate-spin' />}
      {t('Search')}
    </Button>
  )

  const toolbarActions = (
    <div
      className={cn(
        'flex shrink-0 flex-wrap items-center gap-1.5 sm:gap-2',
        props.singleRow && 'logs-toolbar-actions',
        props.groupPrimaryFilters && 'shrink-0 flex-nowrap',
        props.viewOptionsAlignEnd && 'logs-toolbar-actions-align-end'
      )}
    >
      {props.actionStart}
      {!props.hideResetButton && !(isMobile && props.hideResetOnMobile) && (
        <Button
          type='button'
          variant='outline'
          onClick={props.onReset}
          disabled={!props.hasActiveFilters}
          className={props.resetButtonClassName}
        >
          {t('Reset')}
        </Button>
      )}
      {!props.groupPrimaryFilters && searchButton}
      {props.actionEnd}
      {!props.hideViewOptions &&
        !(isMobile && props.hideViewOptionsOnMobile) && (
          <DataTableViewOptions
            table={props.table}
            triggerClassName={cn(
              props.viewOptionsTriggerClassName,
              props.groupPrimaryFilters && 'ms-auto'
            )}
            itemClassName={props.viewOptionsItemClassName}
            triggerLabel={props.viewOptionsLabel}
          />
        )}
    </div>
  )

  let mobileSearchIcon: ReactNode = null
  if (props.searchLoading) {
    mobileSearchIcon = <Loader2 className='animate-spin' />
  } else if (props.iconSearch) {
    mobileSearchIcon = <Search />
  }

  if (isMobile && props.mobilePinnedFilters != null && !useCompactLayout) {
    return (
      <Drawer open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <DataTableMobileFilterPanel
          compact={props.compactMobile}
          inline={props.inlineMobile}
          showCollapseToggle={props.showMobileCollapseToggle}
          className={props.className}
          actions={
            <>
              {props.actionStart}
              <DrawerTrigger asChild>
                <Button
                  type='button'
                  variant={props.inlineMobile ? 'outline' : 'ghost'}
                  aria-label={t('Filter')}
                  className={cn(
                    'text-muted-foreground hover:text-foreground gap-1 px-2',
                    props.inlineMobile && 'h-8 shrink-0 px-3 font-normal',
                    props.inlineMobile &&
                      (mobileFiltersOpen || activeMobileFilterCount > 0) &&
                      'border-primary text-primary',
                    props.compactMobile && 'min-h-9 gap-1.5',
                    activeMobileFilterCount > 0 &&
                      'text-primary hover:text-primary'
                  )}
                >
                  {t('Filter')}
                  {activeMobileFilterCount > 0 && (
                    <Badge
                      className={cn(
                        !props.compactMobile &&
                          'ml-0.5 size-5 justify-center p-0 text-[10px]'
                      )}
                    >
                      {activeMobileFilterCount}
                    </Badge>
                  )}
                </Button>
              </DrawerTrigger>
              {!props.inlineMobile && !props.hideSearchButton && (
                <Button
                  type='button'
                  size={props.iconSearch ? 'icon' : undefined}
                  onClick={props.onSearch}
                  disabled={props.searchLoading || props.searchDisabled}
                  aria-busy={props.searchLoading}
                  aria-label={props.iconSearch ? t('Search') : undefined}
                >
                  {mobileSearchIcon}
                  {!props.iconSearch && t('Search')}
                </Button>
              )}
              {props.actionEnd}
              {!props.hideViewOptions &&
                !(isMobile && props.hideViewOptionsOnMobile) && (
                  <DataTableViewOptions
                    table={props.table}
                    itemClassName={props.viewOptionsItemClassName}
                    triggerLabel={props.viewOptionsLabel}
                  />
                )}
            </>
          }
        >
          {props.compactMobile ? (
            <div className='flex min-w-0 flex-col gap-2.5'>
              {props.stats}
              <div className='w-full min-w-0 [&_button]:min-h-9'>
                {props.mobilePinnedFilters}
              </div>
            </div>
          ) : (
            <div className='grid gap-2'>
              <div className='grid gap-2'>{props.mobilePinnedFilters}</div>
              {props.stats}
            </div>
          )}
        </DataTableMobileFilterPanel>

        <DrawerContent className='max-h-[85dvh] p-0'>
          <div className='mx-auto flex w-full max-w-md flex-1 flex-col overflow-hidden'>
            <DrawerHeader className='border-border/70 border-b px-4 py-3 text-left'>
              <DrawerTitle>{t('Filter')}</DrawerTitle>
              {!props.hideSearchButton && (
                <DrawerDescription>
                  {t('Adjust filters, then search to refresh the logs.')}
                </DrawerDescription>
              )}
            </DrawerHeader>
            <div className='flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 py-3'>
              {props.mobileFilters ?? (
                <>
                  {props.primaryFilters}
                  {props.advancedFilters}
                </>
              )}
            </div>
            {(!props.hideResetButton || !props.hideSearchButton) && (
              <DrawerFooter
                className={cn(
                  'border-border/70 grid gap-2 border-t px-4 py-3',
                  props.hideResetButton ? 'grid-cols-1' : 'grid-cols-2'
                )}
              >
                {!props.hideResetButton && (
                  <Button
                    type='button'
                    variant='outline'
                    onClick={handleMobileReset}
                    disabled={!props.hasActiveFilters}
                    className={props.resetButtonClassName}
                  >
                    {t('Reset')}
                  </Button>
                )}
                {!props.hideSearchButton && (
                  <Button
                    type='button'
                    onClick={handleMobileSearch}
                    disabled={props.searchLoading || props.searchDisabled}
                    className={props.searchButtonClassName}
                  >
                    {props.searchLoading && (
                      <Loader2 className='animate-spin' />
                    )}
                    {t('Search')}
                  </Button>
                )}
              </DrawerFooter>
            )}
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  if (props.singleRow) {
    if (useCompactLayout) {
      return (
        <div
          className={cn('min-w-0', props.className)}
          data-slot='logs-responsive-toolbar'
        >
          <div className='flex min-h-9 items-center justify-between gap-3'>
            <div className='text-muted-foreground min-w-0 truncate text-sm'>
              {props.compactSummary}
            </div>
            <Button
              type='button'
              variant='outline'
              aria-label={t('Filter')}
              aria-expanded={responsiveFiltersOpen}
              aria-controls='common-log-responsive-filters'
              onClick={() => setResponsiveFiltersOpen((isOpen) => !isOpen)}
              className='aria-expanded:bg-background h-8 shrink-0 gap-1.5 px-2.5'
            >
              <Filter aria-hidden='true' className='size-3.5' />
              {t('Filter')}
              {activeMobileFilterCount > 0 && (
                <span className='text-primary text-xs tabular-nums'>
                  {activeMobileFilterCount}
                </span>
              )}
              <ChevronDown
                aria-hidden='true'
                className={cn(
                  'size-3.5 transition-transform',
                  responsiveFiltersOpen && 'rotate-180'
                )}
              />
            </Button>
          </div>
          {responsiveFiltersOpen && (
            <div
              id='common-log-responsive-filters'
              className='mt-3 flex flex-col gap-2 [&>[data-slot=logs-filter-field]]:w-full [&>[data-slot=logs-filter-field]]:!min-w-0 [&>[data-slot=logs-filter-field]]:!flex-none [&>[data-slot=logs-filter-field]]:basis-auto'
            >
              {props.primaryFilters}
              {props.compactTrailingFilter}
              {props.advancedFilters}
              {toolbarActions}
            </div>
          )}
        </div>
      )
    }

    return (
      <div
        className={cn(
          'flex min-w-0 flex-wrap items-center gap-2',
          props.singleRow && 'logs-single-row-toolbar',
          '[&>[data-slot=logs-filter-field]]:min-w-[7rem] [&>[data-slot=logs-filter-field]]:flex-1 [&>[data-slot=logs-filter-field]]:basis-[8rem]',
          props.className
        )}
      >
        {props.groupPrimaryFilters ? (
          <div className='logs-primary-filter-group'>
            {props.primaryFilters}
            {searchButton}
          </div>
        ) : (
          props.primaryFilters
        )}
        {props.compactTrailingFilter}
        {toolbarActions}
        {props.advancedFilters && (
          <div className='flex basis-full flex-wrap items-center gap-2 [&>[data-slot=logs-filter-field]]:min-w-[6.25rem] [&>[data-slot=logs-filter-field]]:flex-1 [&>[data-slot=logs-filter-field]]:basis-[7.5rem]'>
            {props.advancedFilters}
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'bg-card/50 rounded-lg border p-2.5 sm:p-3',
        props.className
      )}
    >
      <div className='flex flex-wrap items-start gap-2'>
        <div
          className={cn(
            'grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]',
            props.filterGridClassName
          )}
        >
          {props.primaryFilters}
        </div>
        {advancedToggle && (
          <div className='flex shrink-0 items-center justify-end'>
            {advancedToggle}
          </div>
        )}
      </div>

      {(advancedOpen || props.showAdvancedToggle === false) &&
        props.advancedFilters && (
          <div
            className={cn(
              'mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]',
              props.filterGridClassName
            )}
          >
            {props.advancedFilters}
          </div>
        )}

      <div
        className={cn(
          'mt-2 flex flex-wrap items-center gap-2',
          props.statsRowClassName
        )}
      >
        {props.stats}
        {toolbarActions}
      </div>
    </div>
  )
}
