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
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { getFreshAuthHeaders } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'

export function useDashboardEvents(userId: number | undefined) {
  const client = useQueryClient()
  const authenticated = useAuthStore((state) => !!state.auth.accessToken)
  const [readyFor, setReadyFor] = useState<number>()

  useEffect(() => {
    if (!userId || !authenticated) return
    const prefix = ['dashboard', 'live', userId]
    let active: AbortController | undefined
    let retry: number | undefined
    let failures = 0
    let started = false
    let nextFallback = 0

    function refresh(scope?: string) {
      const queryKey = scope ? [...prefix, scope] : prefix
      void client.invalidateQueries({ queryKey })
    }

    // Subscribe before the initial snapshot to avoid losing a change between
    // the initial GET and the server registering this listener.
    function startQueries() {
      if (started) return
      started = true
      setReadyFor(userId)
    }
    const initial = window.setTimeout(startQueries, 1500)

    async function connect() {
      if (document.hidden || !navigator.onLine || active) return
      const connection = new AbortController()
      active = connection
      const abort = () => connection.abort()
      let timeout = window.setTimeout(abort, 10_000)
      try {
        const headers = await getFreshAuthHeaders()
        if (
          active !== connection ||
          useAuthStore.getState().auth.user?.id !== userId
        )
          return
        const response = await fetch('/api/data/events', {
          headers: { ...headers, Accept: 'text/event-stream' },
          signal: connection.signal,
          cache: 'no-store',
        })
        if (
          !response.ok ||
          !response.body ||
          !response.headers.get('content-type')?.startsWith('text/event-stream')
        )
          return
        const reader = response.body
          .pipeThrough(new TextDecoderStream())
          .getReader()
        let buffer = ''
        while (active === connection) {
          const { value, done } = await reader.read()
          if (done || active !== connection) break
          window.clearTimeout(timeout)
          timeout = window.setTimeout(abort, 45_000)
          buffer += value
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''
          for (const line of lines) {
            if (!line.startsWith('data:')) continue
            const event = line.slice(5).trim()
            if (event === 'ready') {
              failures = 0
              if (started) refresh()
              startQueries()
            } else if (
              event === 'wallet' ||
              event === 'usage' ||
              event === 'global'
            ) {
              refresh(event)
            }
          }
        }
      } catch {
        // A failed stream must not discard the last successful snapshot.
      } finally {
        window.clearTimeout(timeout)
        connection.abort()
        if (active === connection) {
          active = undefined
          startQueries()
          if (failures > 0 && Date.now() >= nextFallback) {
            refresh()
            nextFallback = Date.now() + 60_000
          }
          const delay = Math.min(60_000, 1000 * 2 ** failures)
          failures = Math.min(6, failures + 1)
          retry = window.setTimeout(connect, delay + Math.random() * 500)
        }
      }
    }

    function stop() {
      window.clearTimeout(retry)
      const connection = active
      active = undefined
      connection?.abort()
    }
    function resume() {
      stop()
      failures = 0
      void connect()
    }
    document.addEventListener('visibilitychange', resume)
    window.addEventListener('online', resume)
    window.addEventListener('offline', stop)
    void connect()
    return () => {
      window.clearTimeout(initial)
      document.removeEventListener('visibilitychange', resume)
      window.removeEventListener('online', resume)
      window.removeEventListener('offline', stop)
      stop()
    }
  }, [authenticated, client, userId])

  return !authenticated || readyFor === userId
}
