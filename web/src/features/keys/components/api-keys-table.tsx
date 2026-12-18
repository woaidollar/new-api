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
import { getRouteApi } from '@tanstack/react-router'
import { flexRender, type Table as TanstackTable } from '@tanstack/react-table'
import { KeyRound, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  DISABLED_ROW_DESKTOP,
  DISABLED_ROW_MOBILE,
  DataTablePage,
  DataTableViewOptions,
  type TableEmptyState,
  useDataTable,
} from '@/components/data-table'
import { StatusBadge } from '@/components/status-badge'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useMediaQuery } from '@/hooks'
import { useTableUrlState } from '@/hooks/use-table-url-state'
import { createServerError } from '@/lib/server-error-message'
import { cn } from '@/lib/utils'

import { getApiKeys, searchApiKeys } from '../api'
import { API_KEY_STATUS, API_KEY_STATUSES, ERROR_MESSAGES } from '../constants'
import type { ApiKey } from '../types'
import { ApiKeyQuotaCell } from './api-key-quota-cell'
import { ApiKeyActivityCell } from './api-key-timestamp-cell'
import {
  ApiKeyCell,
  ModelLimitsCell,
  IpRestrictionsCell,
} from './api-keys-cells'
import { useApiKeysColumns } from './api-keys-columns'
import { useApiKeys } from './api-keys-provider'
import { DataTableBulkActions } from './data-table-bulk-actions'
import { DataTableRowActions } from './data-table-row-actions'

const route = getRouteApi('/_authenticated/keys/')
const API_KEYS_COLUMN_VISIBILITY_STORAGE_KEY = 'api-keys:column-visibility'
const API_KEYS_MOBILE_SKELETON_IDS = Array.from(
  { length: 5 },
  (_, index) => `api-key-mobile-skeleton-${index + 1}`
)

function ApiKeysToolbar({
  table,
  className,
}: {
  table: TanstackTable<ApiKey>
  className?: string
}) {
  const { t } = useTranslation()
  const isMobile = useMediaQuery('(max-width: 1024px)')
  const appliedSearch = table.getState().globalFilter ?? ''
  const [searchValue, setSearchValue] = useState<string>(appliedSearch)
  useEffect(() => setSearchValue(appliedSearch), [appliedSearch])
  const searchLabel = t('Search by name...')
  const statusColumn = table.getColumn('status')
  const statusFilter = statusColumn?.getFilterValue() as string[] | undefined
  const selectedStatus = statusFilter?.[0] ?? String(API_KEY_STATUS.ENABLED)

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <Tabs
        value={selectedStatus}
        onValueChange={(value) => statusColumn?.setFilterValue([value])}
      >
        <TabsList className='workspace-section-tabs max-w-full flex-wrap justify-start group-data-horizontal/tabs:h-auto'>
          <TabsTrigger
            value={String(API_KEY_STATUS.ENABLED)}
            className='px-3 text-xs'
          >
            {t('Available')}
          </TabsTrigger>
          <TabsTrigger
            value={String(API_KEY_STATUS.DISABLED)}
            className='px-3 text-xs'
          >
            {t('Locked tokens')}
          </TabsTrigger>
          <TabsTrigger
            value={String(API_KEY_STATUS.EXPIRED)}
            className='px-3 text-xs'
          >
            {t('Expired')}
          </TabsTrigger>
          <TabsTrigger
            value={String(API_KEY_STATUS.EXHAUSTED)}
            className='px-3 text-xs'
          >
            {t('Exhausted')}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <form
        role='search'
        className='order-2 min-w-0 flex-1 max-lg:order-3 max-lg:w-full max-lg:flex-none'
        onSubmit={(event) => {
          event.preventDefault()
          table.setGlobalFilter(searchValue.trim())
        }}
      >
        <InputGroup aria-label={searchLabel} className='h-[38px] sm:w-60'>
          <InputGroupInput
            className='h-full text-[13px] placeholder:text-[13px] md:text-[13px]'
            value={searchValue}
            placeholder={searchLabel}
            aria-label={searchLabel}
            enterKeyHint='search'
            onChange={(event) => setSearchValue(event.target.value)}
          />
          <InputGroupAddon
            align='inline-end'
            className='self-stretch py-[2px] pr-[2px] has-[>button]:mr-0'
          >
            <InputGroupButton
              type='submit'
              variant='outline'
              className='h-full gap-1 px-[10px] text-[13px] font-normal shadow-xs'
            >
              <Search aria-hidden='true' className='size-[14px]' />
              {t('Search')}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
      {!isMobile && (
        <div className='order-3 ml-auto max-lg:order-2'>
          <DataTableViewOptions
            table={table}
            triggerLabel={t('Options')}
            contentClassName='api-keys-menu'
            triggerClassName='font-normal'
          />
        </div>
      )}
    </div>
  )
}

function isDisabledApiKeyRow(apiKey: ApiKey) {
  return apiKey.status !== API_KEY_STATUS.ENABLED
}

function ApiKeysMobileSkeleton() {
  return (
    <div className='divide-y overflow-hidden'>
      {API_KEYS_MOBILE_SKELETON_IDS.map((id) => (
        <div key={id} className='bg-card space-y-2 p-3.5'>
          <div className='flex items-center justify-between'>
            <Skeleton className='h-4 w-32' />
            <Skeleton className='h-5 w-16 rounded-md' />
          </div>
          <div className='flex items-center justify-between gap-3'>
            <Skeleton className='h-7 w-44' />
            <Skeleton className='h-8 w-16' />
          </div>
          <Skeleton className='h-3 w-28' />
        </div>
      ))}
    </div>
  )
}

function ApiKeysMobileList({
  table,
  isLoading,
  now,
}: {
  table: TanstackTable<ApiKey>
  isLoading: boolean
  now: number
}) {
  const { t } = useTranslation()
  const rows = table.getRowModel().rows

  if (isLoading) return <ApiKeysMobileSkeleton />

  return (
    <div className='divide-y overflow-hidden'>
      {rows.map((row) => {
        const apiKey = row.original
        const statusConfig = API_KEY_STATUSES[apiKey.status]
        const groupCell = row
          .getAllCells()
          .find((cell) => cell.column.id === 'group')
        const expiryCell = row
          .getAllCells()
          .find((cell) => cell.column.id === 'expired_time')

        return (
          <div
            key={row.id}
            className={cn(
              'bg-card min-w-0 space-y-2 p-3.5 text-xs leading-4',
              isDisabledApiKeyRow(apiKey) && DISABLED_ROW_MOBILE
            )}
          >
            <div className='flex items-start justify-between gap-3'>
              <div className='min-w-0'>
                <div className='text-muted-foreground text-[13px] leading-5 font-normal break-words'>
                  {apiKey.name}
                </div>
              </div>
              {statusConfig && (
                <StatusBadge
                  label={t(statusConfig.label)}
                  variant={statusConfig.variant}
                  copyable={false}
                  className='shrink-0 px-0 text-xs font-normal'
                />
              )}
            </div>

            <div className='flex min-w-0 items-center justify-between gap-2'>
              <div className='min-w-0 flex-1 [&_button:first-child]:max-w-full [&_button:first-child]:truncate [&_button:first-child]:px-0'>
                <ApiKeyCell apiKey={apiKey} />
              </div>
              <DataTableRowActions row={row} />
            </div>

            <div className='min-w-0 space-y-3 py-1'>
              <div className='min-w-0'>
                {groupCell &&
                  flexRender(
                    groupCell.column.columnDef.cell,
                    groupCell.getContext()
                  )}
              </div>
              <ApiKeyQuotaCell apiKey={apiKey} now={now} variant='card' />
            </div>

            <div className='flex flex-wrap items-center gap-x-5 gap-y-1'>
              <ModelLimitsCell apiKey={apiKey} detailsTrigger='click' />
              <IpRestrictionsCell apiKey={apiKey} detailsTrigger='click' />
            </div>

            <div className='grid grid-cols-3 items-start gap-3 border-t pt-2'>
              <div className='col-span-2 min-w-0'>
                <ApiKeyActivityCell
                  apiKey={apiKey}
                  now={now}
                  layout='columns'
                />
              </div>
              <div className='min-w-0 space-y-1 [&_[data-slot=status-badge]]:text-xs [&_[data-slot=status-badge]]:font-normal'>
                <div className='text-muted-foreground'>{t('Expires')}</div>
                {expiryCell &&
                  flexRender(
                    expiryCell.column.columnDef.cell,
                    expiryCell.getContext()
                  )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function ApiKeysTable() {
  const { t } = useTranslation()
  const { refreshTrigger, setOpen } = useApiKeys()
  const [now, setNow] = useState(() => Date.now())
  const columns = useApiKeysColumns(now)

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(Date.now())
    }, 30_000)

    return () => window.clearInterval(intervalId)
  }, [])

  const {
    globalFilter,
    onGlobalFilterChange,
    columnFilters,
    onColumnFiltersChange,
    pagination,
    onPaginationChange,
    ensurePageInRange,
  } = useTableUrlState({
    search: route.useSearch(),
    navigate: route.useNavigate(),
    pagination: { defaultPage: 1, defaultPageSize: 20 },
    globalFilter: { enabled: true, key: 'filter' },
    columnFilters: [{ columnId: 'status', searchKey: 'status', type: 'array' }],
  })

  const statusFilter = (columnFilters.find((filter) => filter.id === 'status')
    ?.value ?? []) as string[]
  const searchTerm = globalFilter?.trim() || ''
  const shouldSearch = Boolean(searchTerm)

  // Fetch data with React Query
  // eslint-disable-next-line @tanstack/query/exhaustive-deps
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: [
      'keys',
      pagination.pageIndex + 1,
      pagination.pageSize,
      globalFilter,
      statusFilter,
      refreshTrigger,
    ],
    queryFn: async () => {
      const result = shouldSearch
        ? await searchApiKeys({
            keyword: searchTerm,
            token: '',
            status: statusFilter,
            p: pagination.pageIndex + 1,
            size: pagination.pageSize,
          })
        : await getApiKeys({
            p: pagination.pageIndex + 1,
            size: pagination.pageSize,
            status: statusFilter,
          })

      if (!result.success) {
        throw createServerError(
          result,
          t(
            shouldSearch
              ? ERROR_MESSAGES.SEARCH_FAILED
              : ERROR_MESSAGES.LOAD_FAILED
          )
        )
      }

      return {
        items: result.data?.items || [],
        total: result.data?.total || 0,
      }
    },
    placeholderData: (previousData) => previousData,
  })

  const apiKeys = data?.items || []

  const { table } = useDataTable({
    data: apiKeys,
    columns,
    enableRowSelection: true,
    columnFilters,
    columnVisibilityStorageKey: API_KEYS_COLUMN_VISIBILITY_STORAGE_KEY,
    globalFilter,
    pagination,
    globalFilterFn: () => true,
    onPaginationChange,
    onGlobalFilterChange,
    onColumnFiltersChange,
    manualPagination: true,
    totalCount: data?.total || 0,
    ensurePageInRange,
  })

  const columnVisibility = table.getState().columnVisibility
  useEffect(() => {
    // Restore the dates hidden by the previous default when adopting the combined time column.
    if (
      columnVisibility.activity_time === undefined &&
      columnVisibility.created_time === false &&
      columnVisibility.accessed_time === false &&
      columnVisibility.expired_time === false
    ) {
      table.setColumnVisibility((previous) => ({
        ...previous,
        activity_time: true,
        expired_time: true,
      }))
    }
  }, [columnVisibility, table])

  let emptyState: TableEmptyState
  if (isError) {
    emptyState = {
      title: t(
        shouldSearch ? ERROR_MESSAGES.SEARCH_FAILED : ERROR_MESSAGES.LOAD_FAILED
      ),
      onRetry: () => void refetch(),
    }
  } else if (shouldSearch) {
    emptyState = {
      icon: Search,
      title: t('No matching tokens'),
      description: t('Try another name or switch to a different token status.'),
      action: {
        label: t('Clear search'),
        onClick: () => table.setGlobalFilter(''),
      },
    }
  } else if (
    statusFilter[0] &&
    statusFilter[0] !== String(API_KEY_STATUS.ENABLED)
  ) {
    emptyState = {
      icon: KeyRound,
      title: t('No tokens with this status'),
      action: {
        label: t('View available tokens'),
        onClick: () =>
          table
            .getColumn('status')
            ?.setFilterValue([String(API_KEY_STATUS.ENABLED)]),
      },
    }
  } else {
    emptyState = {
      icon: KeyRound,
      title: t('No available tokens'),
      description: t('Create a token to call models from your app.'),
      action: { label: t('Create API Key'), onClick: () => setOpen('create') },
    }
  }

  return (
    <DataTablePage
      table={table}
      columns={columns}
      isLoading={isLoading}
      isFetching={isFetching}
      emptyState={emptyState}
      skeletonKeyPrefix='api-keys-skeleton'
      joinedPagination
      fixedHeight
      mobileBreakpoint={1024}
      className='flex h-full min-h-0 flex-1 flex-col gap-0'
      surfaceClassName='api-keys-table-surface -mx-4 flex min-h-0 self-stretch flex-1 flex-col rounded-none border-0'
      tableClassName='api-keys-table-frame rounded-none border-0'
      toolbar={
        <ApiKeysToolbar table={table} className='-mx-4 border-b px-4 py-2' />
      }
      mobile={
        <ApiKeysMobileList table={table} isLoading={isLoading} now={now} />
      }
      getRowClassName={(row) =>
        isDisabledApiKeyRow(row.original) ? DISABLED_ROW_DESKTOP : undefined
      }
      bulkActions={<DataTableBulkActions table={table} />}
    />
  )
}
