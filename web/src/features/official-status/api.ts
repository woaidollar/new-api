import { useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api'
import { requireServerSuccess } from '@/lib/server-error-message'

export type OfficialProvider = {
  id: string
  name: string
  url: string
  status: string
  available: boolean
  checked_at: string
  updated_at: string
  components:
    | { id: string; name: string; status: string; group: boolean }[]
    | null
  incidents:
    | { id?: string; name: string; status: string; updated_at: string }[]
    | null
  history:
    | { date: string; states: Record<string, string>; samples: number }[]
    | null
}

export function useOfficialStatus() {
  return useQuery({
    queryKey: ['official-status'],
    queryFn: async () => {
      const response = await api.get<{
        success: boolean
        data: OfficialProvider[]
      }>('/api/official-status')
      return requireServerSuccess(response.data).data
    },
    staleTime: 60_000,
    refetchInterval: 60_000,
    meta: { errorToast: false },
  })
}
