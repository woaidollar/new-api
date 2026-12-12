import type { SetupResponse } from '@/features/setup/types'

export function createSetupStatusLoader(
  fetchStatus: () => Promise<SetupResponse | null>
) {
  let checked = false
  let inFlight: Promise<SetupResponse | null> | null = null
  let lastStatus: SetupResponse | null = null

  return {
    isChecked: () => checked,
    load: () => {
      if (checked) return Promise.resolve(lastStatus)
      if (inFlight) return inFlight

      inFlight = fetchStatus()
        .then((status) => {
          lastStatus = status
          checked = Boolean(status?.success && status.data)
          return status
        })
        .catch(() => null)
        .finally(() => {
          inFlight = null
        })

      return inFlight
    },
  }
}
