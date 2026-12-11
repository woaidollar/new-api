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
import { useSearch } from '@tanstack/react-router'
import { useMemo, useCallback, useState } from 'react'

import { useDebounce } from '@/hooks/use-debounce'

import {
  FILTER_ALL,
  SORT_OPTIONS,
  QUOTA_TYPES,
  ENDPOINT_TYPES,
  DEFAULT_TOKEN_UNIT,
  VIEW_MODES,
  type ViewMode,
} from '../constants'
import { filterAndSortModels, extractAllTags, parseTags } from '../lib/filters'
import type { ModelOrder, PricingModel, TokenUnit } from '../types'

type FilterState = {
  search?: string
  sort?: string
  vendors?: string[]
  groups?: string[]
  tags?: string[]
  vendor?: string
  group?: string
  quotaType?: string
  endpointType?: string
  tag?: string
  tokenUnit?: TokenUnit
  view?: ViewMode
  rechargePrice?: boolean
}

function normalizeViewMode(value: unknown): ViewMode {
  if (value === VIEW_MODES.TABLE) {
    return VIEW_MODES.TABLE
  }
  return VIEW_MODES.CARD
}

export function useFilters(models: PricingModel[], modelOrder?: ModelOrder) {
  const search = useSearch({ from: '/pricing/' })
  const [filterState, setFilterState] = useState<FilterState>(() => ({
    search: search.search,
    sort: search.sort,
    vendor: search.vendor,
    group: search.group,
    quotaType: search.quotaType,
    endpointType: search.endpointType,
    tag: search.tag,
    tokenUnit: search.tokenUnit,
    view: search.view,
    rechargePrice: search.rechargePrice,
  }))

  const searchInput = filterState.search || ''
  const debouncedSearchInput = useDebounce(searchInput, 200)
  const sortBy = filterState.sort || SORT_OPTIONS.MOST_TOKENS
  const vendorFilters = useMemo(
    () =>
      filterState.vendors ??
      (filterState.vendor && filterState.vendor !== FILTER_ALL
        ? [filterState.vendor]
        : []),
    [filterState.vendors, filterState.vendor]
  )
  const groupFilters = useMemo(
    () =>
      filterState.groups ??
      (filterState.group && filterState.group !== FILTER_ALL
        ? [filterState.group]
        : []),
    [filterState.groups, filterState.group]
  )
  const tagFilters = useMemo(
    () =>
      filterState.tags ??
      (filterState.tag && filterState.tag !== FILTER_ALL
        ? [filterState.tag]
        : []),
    [filterState.tags, filterState.tag]
  )
  const vendorFilter = filterState.vendor || FILTER_ALL
  const groupFilter = filterState.group || FILTER_ALL
  const quotaTypeFilter = filterState.quotaType || QUOTA_TYPES.ALL
  const endpointTypeFilter = filterState.endpointType || ENDPOINT_TYPES.ALL
  const tagFilter = filterState.tag || FILTER_ALL
  const tokenUnit: TokenUnit =
    filterState.tokenUnit === 'K' ? 'K' : DEFAULT_TOKEN_UNIT
  const viewMode = normalizeViewMode(filterState.view)
  const showRechargePrice = filterState.rechargePrice === true

  const updateFilters = useCallback((updates: Record<string, unknown>) => {
    setFilterState((prev) => {
      const next: Record<string, unknown> = { ...prev, ...updates }
      for (const key of Object.keys(next)) {
        if (next[key] === undefined || next[key] === null) {
          delete next[key]
        }
      }
      return next as FilterState
    })
  }, [])

  const setSearchInput = useCallback(
    (v: string) => updateFilters({ search: v || undefined }),
    [updateFilters]
  )
  const setSortBy = useCallback(
    (v: string) =>
      updateFilters({ sort: v === SORT_OPTIONS.MOST_TOKENS ? undefined : v }),
    [updateFilters]
  )
  const setVendorFilter = useCallback(
    (v: string) => updateFilters({ vendor: v === FILTER_ALL ? undefined : v }),
    [updateFilters]
  )
  const setGroupFilter = useCallback(
    (v: string) => updateFilters({ group: v === FILTER_ALL ? undefined : v }),
    [updateFilters]
  )
  const setQuotaTypeFilter = useCallback(
    (v: string) =>
      updateFilters({ quotaType: v === QUOTA_TYPES.ALL ? undefined : v }),
    [updateFilters]
  )
  const setEndpointTypeFilter = useCallback(
    (v: string) =>
      updateFilters({
        endpointType: v === ENDPOINT_TYPES.ALL ? undefined : v,
      }),
    [updateFilters]
  )
  const setTagFilter = useCallback(
    (v: string) => updateFilters({ tag: v === FILTER_ALL ? undefined : v }),
    [updateFilters]
  )
  const setTokenUnit = useCallback(
    (v: TokenUnit) =>
      updateFilters({ tokenUnit: v === DEFAULT_TOKEN_UNIT ? undefined : v }),
    [updateFilters]
  )
  const setViewMode = useCallback(
    (v: ViewMode) =>
      updateFilters({ view: v === VIEW_MODES.CARD ? undefined : v }),
    [updateFilters]
  )
  const setShowRechargePrice = useCallback(
    (v: boolean) => updateFilters({ rechargePrice: v || undefined }),
    [updateFilters]
  )

  const availableTags = useMemo(() => {
    if (!models || models.length === 0) return []
    return extractAllTags(models)
  }, [models])

  const filteredModels = useMemo(() => {
    if (!models || models.length === 0) return []

    return filterAndSortModels(models, {
      search: debouncedSearchInput,
      vendor: FILTER_ALL,
      group: FILTER_ALL,
      quotaType: quotaTypeFilter,
      endpointType: endpointTypeFilter,
      tag: FILTER_ALL,
      sortBy,
      modelOrder,
    }).filter(
      (model) =>
        (vendorFilters.length === 0 ||
          vendorFilters.includes(model.vendor_name ?? '')) &&
        (groupFilters.length === 0 ||
          model.enable_groups?.some((group) => groupFilters.includes(group))) &&
        (tagFilters.length === 0 ||
          parseTags(model.tags).some((tag) =>
            tagFilters.some(
              (selected) => selected.toLowerCase() === tag.toLowerCase()
            )
          ))
    )
  }, [
    models,
    modelOrder,
    debouncedSearchInput,
    vendorFilters,
    groupFilters,
    quotaTypeFilter,
    endpointTypeFilter,
    tagFilters,
    sortBy,
  ])

  const hasActiveFilters = useMemo(
    () =>
      vendorFilters.length > 0 ||
      groupFilters.length > 0 ||
      quotaTypeFilter !== QUOTA_TYPES.ALL ||
      endpointTypeFilter !== ENDPOINT_TYPES.ALL ||
      tagFilters.length > 0,
    [
      vendorFilters,
      groupFilters,
      quotaTypeFilter,
      endpointTypeFilter,
      tagFilters,
    ]
  )

  const activeFilterCount = useMemo(
    () =>
      (vendorFilters.length > 0 ? 1 : 0) +
      (groupFilters.length > 0 ? 1 : 0) +
      (quotaTypeFilter !== QUOTA_TYPES.ALL ? 1 : 0) +
      (endpointTypeFilter !== ENDPOINT_TYPES.ALL ? 1 : 0) +
      (tagFilters.length > 0 ? 1 : 0),
    [
      vendorFilters,
      groupFilters,
      quotaTypeFilter,
      endpointTypeFilter,
      tagFilters,
    ]
  )

  const clearFilters = useCallback(() => {
    updateFilters({
      vendors: [],
      groups: [],
      tags: [],
      vendor: undefined,
      group: undefined,
      quotaType: undefined,
      endpointType: undefined,
      tag: undefined,
    })
  }, [updateFilters])

  const clearSearch = useCallback(() => {
    updateFilters({ search: undefined })
  }, [updateFilters])

  return {
    vendorFilters,
    groupFilters,
    tagFilters,
    setVendorFilters: (vendors: string[]) =>
      updateFilters({ vendors, vendor: undefined }),
    setGroupFilters: (groups: string[]) =>
      updateFilters({ groups, group: undefined }),
    setTagFilters: (tags: string[]) => updateFilters({ tags, tag: undefined }),
    searchInput,
    sortBy,
    vendorFilter,
    groupFilter,
    quotaTypeFilter,
    endpointTypeFilter,
    tagFilter,
    tokenUnit,
    viewMode,
    showRechargePrice,
    setSearchInput,
    setSortBy,
    setVendorFilter,
    setGroupFilter,
    setQuotaTypeFilter,
    setEndpointTypeFilter,
    setTagFilter,
    setTokenUnit,
    setViewMode,
    setShowRechargePrice,
    filteredModels,
    hasActiveFilters,
    activeFilterCount,
    availableTags,
    clearFilters,
    clearSearch,
  }
}
