import { describe, expect, test, vi } from 'vitest'

import { createSetupStatusLoader } from '../setup-status'

const initializedStatus = {
  success: true,
  data: {
    status: true,
    root_init: true,
    database_type: 'sqlite',
  },
}

describe('setup status loader', () => {
  test('concurrent route checks share one request and reuse its result', async () => {
    let resolveRequest: (value: typeof initializedStatus) => void = () => {}
    const fetchStatus = vi.fn(
      () =>
        new Promise<typeof initializedStatus>((resolve) => {
          resolveRequest = resolve
        })
    )
    const loader = createSetupStatusLoader(fetchStatus)

    const first = loader.load()
    const second = loader.load()

    expect(fetchStatus).toHaveBeenCalledTimes(1)
    resolveRequest(initializedStatus)
    await expect(Promise.all([first, second])).resolves.toEqual([
      initializedStatus,
      initializedStatus,
    ])
    expect(loader.isChecked()).toBe(true)
    await expect(loader.load()).resolves.toEqual(initializedStatus)
    expect(fetchStatus).toHaveBeenCalledTimes(1)
  })

  test('a failed setup request remains retryable', async () => {
    const fetchStatus = vi
      .fn<() => Promise<typeof initializedStatus>>()
      .mockRejectedValueOnce(new Error('temporary network failure'))
      .mockResolvedValueOnce(initializedStatus)
    const loader = createSetupStatusLoader(fetchStatus)

    await expect(loader.load()).resolves.toBeNull()
    expect(loader.isChecked()).toBe(false)
    await expect(loader.load()).resolves.toEqual(initializedStatus)
    expect(loader.isChecked()).toBe(true)
    expect(fetchStatus).toHaveBeenCalledTimes(2)
  })
})
