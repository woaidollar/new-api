import { getFreshAuthHeaders } from '@/lib/auth-session'
import { useAuthStore } from '@/stores/auth-store'

// The embedded workbench can list masked tokens and use model routes only.
// Keep dashboard credentials out of the frame, script arguments and response objects.
export function createCanvasHost(frame: HTMLIFrameElement, userId: number) {
  function checkOwner() {
    if (
      !frame.isConnected ||
      useAuthStore.getState().auth.user?.id !== userId
    ) {
      throw new Error('Canvas session changed')
    }
  }

  // Axios errors can contain the full dashboard request headers.
  function unavailable(): never {
    throw new Error('Canvas authorization unavailable')
  }

  return {
    userId,
    async listTokens() {
      const { getApiKeys } = await import('@/features/keys/api')
      const items = []
      for (let p = 1; ; p++) {
        checkOwner()
        const { success, data } = await getApiKeys({
          p,
          size: 100,
          status: ['1'],
        }).catch(unavailable)
        checkOwner()
        if (!success || !data) throw new Error('Token list unavailable')
        const now = Math.floor(Date.now() / 1000)
        for (const token of data.items ?? []) {
          if (
            token.status === 1 &&
            (token.expired_time === -1 || token.expired_time > now) &&
            (token.unlimited_quota || token.remain_quota > 0)
          ) {
            items.push({
              id: token.id,
              name: token.name,
              group: token.group ?? '',
              suffix: token.key.includes('*') ? token.key.slice(-4) : '',
            })
          }
        }
        if (!data.items?.length || p * (data.page_size || 100) >= data.total) {
          break
        }
      }
      return items
    },
    async relay(tokenId: number, input: Request) {
      checkOwner()
      const request = new Request(input)
      const url = new URL(request.url)
      if (
        !Number.isSafeInteger(tokenId) ||
        tokenId <= 0 ||
        url.origin !== window.location.origin ||
        !/^\/v1(?:beta)?\//.test(url.pathname) ||
        /%2f|%5c|%2e/i.test(url.pathname) ||
        url.searchParams.has('key') ||
        !['GET', 'POST'].includes(request.method)
      ) {
        throw new Error('Invalid canvas request')
      }
      const { Authorization } = await getFreshAuthHeaders().catch(unavailable)
      checkOwner()
      if (!Authorization?.startsWith('Bearer ')) {
        throw new Error('Session expired')
      }
      const headers = new Headers()
      for (const name of [
        'Content-Type',
        'Accept',
        'anthropic-version',
        'anthropic-beta',
        'OpenAI-Beta',
      ]) {
        const value = request.headers.get(name)
        if (value) headers.set(name, value)
      }
      headers.set(
        'Authorization',
        `Canvas ${tokenId} ${Authorization.slice(7)}`
      )
      return fetch(request, {
        headers,
        redirect: 'error',
        mode: 'same-origin',
        credentials: 'omit',
        cache: 'no-store',
      })
    },
  }
}
