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
import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import {
  createRootRouteWithContext,
  Outlet,
  redirect,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { useEffect } from 'react'

import { NavigationProgress } from '@/components/navigation-progress'
import { Toaster } from '@/components/ui/sonner'
import { ThemeCustomizationProvider } from '@/context/theme-customization-provider'
import { AuthDialog } from '@/features/auth/components/auth-dialog'
import { openAuthDialog } from '@/features/auth/lib/auth-prompt'
import { saveInvitationLinkCode } from '@/features/auth/lib/storage'
import { GeneralError } from '@/features/errors/general-error'
import { NotFoundError } from '@/features/errors/not-found-error'
import { getSetupStatus } from '@/features/setup/api'
import { useSystemConfig } from '@/hooks/use-system-config'
import {
  bootstrapAuthentication,
  clearAuthenticatedClientState,
  clearAuthentication,
} from '@/lib/auth-session'
import { subscribeAuthSessionEvents } from '@/lib/auth-session-sync'
import { resolveLegacyRoute } from '@/lib/legacy-route'
import { createSetupStatusLoader } from '@/lib/setup-status'
import { useAuthStore } from '@/stores/auth-store'

const setupStatusLoader = createSetupStatusLoader(() =>
  getSetupStatus().catch((error) => {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.warn('[root.beforeLoad] setup status check failed', error)
    }
    return null
  })
)

function RootComponent() {
  const isHome = useRouterState({
    select: (state) => state.location.pathname === '/',
  })
  const locationHref = useRouterState({
    select: (state) => state.location.href,
  })
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Load system configuration (logo, system name, etc.) from backend
  useSystemConfig({ autoLoad: true })

  useEffect(() => {
    if (!isHome) return

    // The public homepage does not need auth or setup checks before rendering.
    void bootstrapAuthentication().catch(() => undefined)
    void setupStatusLoader.load().then((status) => {
      if (status?.success && status.data && !status.data.status) {
        void navigate({ to: '/setup', replace: true })
      }
    })
  }, [isHome, navigate])

  useEffect(() => {
    const aff = new URL(locationHref, window.location.origin).searchParams
      .get('aff')
      ?.trim()
    if (aff) {
      saveInvitationLinkCode(aff)
    }
  }, [locationHref])

  useEffect(
    () =>
      useAuthStore.subscribe((state, previousState) => {
        const sid = state.auth.session?.sid
        const previousSID = previousState.auth.session?.sid
        if (sid !== previousSID) {
          queryClient.clear()
        }
      }),
    [queryClient]
  )

  useEffect(
    () =>
      subscribeAuthSessionEvents((event) => {
        const currentSID = useAuthStore.getState().auth.session?.sid

        if (event.kind === 'authenticated') {
          if (event.sid === currentSID) return
          if (currentSID) {
            clearAuthentication(false)
          }
          window.location.reload()
          return
        }

        if (currentSID && event.sid === currentSID) {
          clearAuthenticatedClientState(queryClient, false)
          void navigate({ to: '/', replace: true })
        }
      }),
    [navigate, queryClient]
  )

  useEffect(() => {
    const intercept = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }
      const anchor = (event.target as Element | null)?.closest('a')
      if (!anchor || anchor.target === '_blank') return
      const url = new URL(anchor.href, window.location.href)
      if (
        url.origin === window.location.origin &&
        url.pathname === '/sign-in'
      ) {
        event.preventDefault()
        event.stopPropagation()
        openAuthDialog(url.searchParams.get('redirect') || undefined)
      }
    }
    document.addEventListener('click', intercept, true)
    return () => document.removeEventListener('click', intercept, true)
  }, [])

  return (
    <ThemeCustomizationProvider>
      <NavigationProgress />
      <Outlet />
      <AuthDialog global onOpen={() => undefined} />
      <Toaster closeButton duration={5000} position='top-center' richColors />
      {import.meta.env.MODE === 'development' && !isHome && (
        <>
          <ReactQueryDevtools buttonPosition='bottom-right' />
          <TanStackRouterDevtools
            position='bottom-right'
            toggleButtonProps={{ style: { bottom: '4.5rem' } }}
          />
        </>
      )}
    </ThemeCustomizationProvider>
  )
}

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  // 应用初始化与路由解析前统一校验会话
  beforeLoad: async ({ location }) => {
    const legacyTarget = resolveLegacyRoute(location.href)
    if (legacyTarget) {
      throw redirect({ href: legacyTarget, replace: true })
    }

    const pathname = location?.pathname || ''
    const isPublicHome = pathname === '/'
    const needsSetupCheck =
      !setupStatusLoader.isChecked() &&
      !pathname.startsWith('/setup') &&
      !isPublicHome
    const authBootstrap = isPublicHome
      ? Promise.resolve(null)
      : bootstrapAuthentication()

    // 只检查 setup 状态（如果需要）
    if (needsSetupCheck) {
      const [status] = await Promise.all([
        setupStatusLoader.load(),
        authBootstrap,
      ])

      if (status?.success && status.data) {
        if (!status.data.status) {
          throw redirect({ to: '/setup' })
        }
      }
    } else {
      await authBootstrap
    }
  },
  component: RootComponent,
  pendingMs: 150,
  pendingComponent: () => (
    <div
      className='bg-background text-foreground grid min-h-svh place-items-center'
      role='status'
      aria-label='Loading application'
    >
      <div className='text-muted-foreground flex items-center gap-3 text-sm'>
        <span
          className='size-5 animate-spin rounded-full border-2 border-current border-r-transparent'
          aria-hidden='true'
        />
        <span>Loading...</span>
      </div>
    </div>
  ),
  notFoundComponent: NotFoundError,
  errorComponent: GeneralError,
})
