import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { createCanvasHost } from '../components/site-canvas-host'

const mocks = vi.hoisted(() => ({
  userId: 1,
  keys: vi.fn(),
  headers: vi.fn(),
}))

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: { getState: () => ({ auth: { user: { id: mocks.userId } } }) },
}))
vi.mock('@/features/keys/api', () => ({ getApiKeys: mocks.keys }))
vi.mock('@/lib/auth-session', () => ({ getFreshAuthHeaders: mocks.headers }))

const frame = document.createElement('iframe')
const host = createCanvasHost(frame, 1)
const url = (path: string) => new URL(path, window.location.origin).href

beforeEach(() => {
  mocks.userId = 1
  document.body.append(frame)
  mocks.headers.mockResolvedValue({ Authorization: 'Bearer session' })
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('ok')))
})

afterEach(() => {
  frame.remove()
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

it('lists only usable keys and returns only the display fields', async () => {
  const token = {
    name: 'My key',
    group: 'A',
    key: 'abcd**********1234',
    status: 1,
    expired_time: -1,
    remain_quota: 1,
  }
  const items = [
    { ...token, id: 1 },
    { ...token, id: 2, status: 2 },
    { ...token, id: 3, expired_time: 1 },
    { ...token, id: 4, remain_quota: 0 },
  ]
  mocks.keys
    .mockResolvedValueOnce({
      success: true,
      data: { items, page_size: 4, total: 5 },
    })
    .mockResolvedValueOnce({
      success: true,
      data: {
        items: [{ ...token, id: 5, unlimited_quota: true, remain_quota: 0 }],
        page_size: 4,
        total: 5,
      },
    })
  expect(await host.listTokens()).toEqual(
    [1, 5].map((id) => ({ id, name: 'My key', group: 'A', suffix: '1234' }))
  )
})

it('keeps dashboard request errors out of the frame', async () => {
  mocks.keys.mockRejectedValueOnce({
    config: { headers: { Authorization: 'Bearer session' } },
  })
  await expect(host.listTokens()).rejects.toThrow(
    'Canvas authorization unavailable'
  )
})

it('replaces supplied authentication and blocks redirects on model requests', async () => {
  const request = new Request(url('/v1/models'), {
    headers: { 'x-api-key': 'unexpected' },
  })
  await host.relay(8, request)
  const init = vi.mocked(fetch).mock.calls[0][1]
  if (!init) throw new Error('Missing model request options')
  expect(init.redirect).toBe('error')
  expect(init.credentials).toBe('omit')
  const headers = new Headers(init.headers)
  expect(headers.get('Authorization')).toBe('Canvas 8 session')
  expect(headers.has('x-api-key')).toBe(false)
})

it.each([
  '/api/token/1/key',
  '/v1/models?key=x',
  'https://example.org/v1/models',
])('rejects %s before fetching', async (path) => {
  await expect(host.relay(1, new Request(url(path)))).rejects.toThrow()
  expect(fetch).not.toHaveBeenCalled()
})

it('rejects a pending relay when the account changes', async () => {
  const pending = host.relay(1, new Request(url('/v1/models')))
  mocks.userId = 2
  await expect(pending).rejects.toThrow('Canvas session changed')
  expect(fetch).not.toHaveBeenCalled()
})
