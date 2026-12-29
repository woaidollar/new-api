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

import { api } from '@/lib/api'
import { requireServerSuccess } from '@/lib/server-error-message'
import { computeTimeRange, getRollingDateRange } from '@/lib/time'

import { buildQueryParams, getDefaultDays } from '../lib/filters'
import type { DashboardFilters, QuotaDataItem } from '../types'

type Snapshot = {
  revision: string
  stored: QuotaDataItem[] | null
  pending: QuotaDataItem[]
}

type CachedUsage = {
  revision?: string
  storedAt: number
  buckets: string
  stored: QuotaDataItem[]
  pending: QuotaDataItem[]
  minutes: number
}

export function useLiveUsage(
  userId: number | undefined,
  filters: DashboardFilters,
  admin = false
) {
  const scope = admin ? 'global' : 'usage'
  return useQuery({
    queryKey: [
      'dashboard',
      'live',
      userId,
      scope,
      filters.rollingDays
        ? {
            rollingDays: filters.rollingDays,
            time_granularity: filters.time_granularity,
            username: filters.username,
          }
        : filters,
    ] as const,
    enabled: !!userId,
    retry: false,
    queryFn: async ({ client, queryKey, signal }): Promise<CachedUsage> => {
      const range = filters.rollingDays
        ? getRollingDateRange(filters.rollingDays)
        : { start: filters.start_timestamp, end: filters.end_timestamp }
      const params = buildQueryParams(
        computeTimeRange(
          getDefaultDays(filters.time_granularity),
          range.start,
          range.end
        ),
        filters
      )
      // The server stores hourly buckets. Reuse only the persisted part of
      // the same range, never accumulate successive pending snapshots.
      const buckets = [
        Math.ceil(params.start_timestamp / 3600),
        Math.floor(params.end_timestamp / 3600),
      ].join('-')
      const previous = client.getQueryData<CachedUsage>(queryKey)
      const revision =
        previous?.buckets === buckets &&
        Date.now() - previous.storedAt < 300_000
          ? previous.revision
          : undefined
      const response = await api.get<{
        success: boolean
        data: Snapshot | QuotaDataItem[]
      }>(admin ? '/api/data' : '/api/data/self', {
        params: { ...params, live: 1, revision },
        signal,
        disableDuplicate: true,
      })
      const { data } = requireServerSuccess(response.data)
      const minutes = (params.end_timestamp - params.start_timestamp) / 60
      // An older backend returns the original array during a rolling upgrade.
      if (Array.isArray(data)) {
        return {
          buckets,
          minutes,
          stored: data,
          storedAt: Date.now(),
          pending: [],
        }
      }
      const reused = previous && revision && data.revision === revision
      return {
        buckets,
        minutes,
        revision: data.revision,
        stored: reused ? previous.stored : (data.stored ?? []),
        storedAt: reused ? previous.storedAt : Date.now(),
        pending: data.pending,
      }
    },
    select: selectUsage,
  })
}

function selectUsage(data: CachedUsage) {
  return { rows: data.stored.concat(data.pending), minutes: data.minutes }
}
