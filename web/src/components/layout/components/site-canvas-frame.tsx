import { useRouterState } from '@tanstack/react-router'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'

import { AnimatedOutlet } from '@/components/page-transition'
import { useTheme } from '@/context/theme-provider'
import { useAuthStore } from '@/stores/auth-store'

import { createCanvasHost } from './site-canvas-host'

type CanvasPage = 'create' | 'canvas' | 'prompts'

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    canvasPage?: CanvasPage
  }
}

// Keep the iframe outside the route-keyed transition while switching workspace tabs.
export function WorkspaceOutlet() {
  const page = useRouterState({
    select: (state) => state.matches.at(-1)?.staticData.canvasPage,
  })
  return page ? <SiteCanvasFrame page={page} /> : <AnimatedOutlet />
}

function SiteCanvasFrame({ page }: { page: CanvasPage }) {
  const { resolvedTheme } = useTheme()
  const { i18n, t } = useTranslation()
  const language = i18n.resolvedLanguage || i18n.language || 'en'
  const title = {
    create: t('Creative Studio'),
    canvas: t('Infinite Canvas'),
    prompts: t('Prompt Library'),
  }[page]
  const search = useRouterState({ select: (state) => state.location.searchStr })
  const userId = useAuthStore((state) => state.auth.user?.id)
  const frame = useRef<HTMLIFrameElement>(null)
  const attachFrame = useCallback(
    (element: HTMLIFrameElement | null) => {
      frame.current = element
      if (element && userId) {
        Object.assign(element, {
          canvasHost: createCanvasHost(element, userId),
        })
      }
    },
    [userId]
  )
  const [src] = useState(() => {
    const params = new URLSearchParams(search)
    const project = params.get('project')
    const session = params.get('session')
    const query = new URLSearchParams({
      hostTheme: resolvedTheme,
      hostLanguage: language,
    })
    if (page === 'create' && session && session.length <= 256) {
      query.set('session', session)
    }
    const suffix =
      page === 'canvas' && project && /^[\w-]{1,128}$/.test(project)
        ? `/${project}`
        : ''
    return `/infinite-canvas/${page}${suffix}?${query}`
  })
  const [dialogOpen, setDialogOpen] = useState(false)

  useLayoutEffect(() => {
    // The same-origin child reads the latest URL, including back/forward changes.
    frame.current?.contentWindow?.postMessage(
      { type: 'newapi:canvas-navigate' },
      window.location.origin
    )
  }, [page, search])

  useLayoutEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.origin === window.location.origin &&
        event.source === frame.current?.contentWindow &&
        event.data?.type === 'newapi:canvas-session' &&
        page === 'create'
      ) {
        const id = event.data.id
        if (
          id !== null &&
          (typeof id !== 'string' || !id.length || id.length > 256)
        ) {
          return
        }
        const url = new URL(window.location.href)
        if (url.pathname.replace(/\/$/, '') !== '/inspiration') return
        if (id) url.searchParams.set('session', id)
        else url.searchParams.delete('session')
        if (url.href !== window.location.href) {
          window.history.replaceState(window.history.state, '', url)
        }
        return
      }
      if (
        event.origin === window.location.origin &&
        event.source === frame.current?.contentWindow &&
        event.data?.type === 'newapi:canvas-project' &&
        page === 'canvas'
      ) {
        const id = event.data.id
        if (
          id !== null &&
          (typeof id !== 'string' || !/^[\w-]{1,128}$/.test(id))
        ) {
          return
        }
        const url = new URL(window.location.href)
        if (url.pathname.replace(/\/$/, '') !== '/canvas') return
        if (id) url.searchParams.set('project', id)
        else url.searchParams.delete('project')
        if (url.href !== window.location.href) {
          window.history.replaceState(window.history.state, '', url)
        }
        return
      }
      if (
        event.origin !== window.location.origin ||
        event.source !== frame.current?.contentWindow ||
        event.data?.type !== 'newapi:canvas-dialog'
      ) {
        return
      }
      setDialogOpen(event.data.open === true)
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [page])

  useLayoutEffect(() => {
    const element = frame.current
    if (!element || !dialogOpen) return
    // The top layer avoids clipping by the site's sidebar and page containers.
    if (typeof element.showPopover === 'function') {
      element.setAttribute('popover', 'manual')
      element.showPopover()
    }
    return () => {
      if (element.hasAttribute('popover')) {
        if (element.matches(':popover-open')) element.hidePopover()
        element.removeAttribute('popover')
      }
    }
  }, [dialogOpen])
  const sendTheme = useCallback(() => {
    const target = frame.current?.contentWindow
    target?.postMessage(
      { type: 'newapi:canvas-language', language },
      window.location.origin
    )
    target?.postMessage(
      { type: 'newapi:canvas-theme', theme: resolvedTheme },
      window.location.origin
    )
    const style = window.getComputedStyle(document.body)
    target?.postMessage(
      {
        type: 'newapi:canvas-colors',
        primary: style.getPropertyValue('--primary').trim(),
        foreground: style.getPropertyValue('--primary-foreground').trim(),
        surfaces: Object.fromEntries(
          [
            'background',
            'foreground',
            'card',
            'card-foreground',
            'muted',
            'muted-foreground',
            'border',
            'input',
            'popover',
            'popover-foreground',
            'secondary',
            'secondary-foreground',
            'accent',
            'accent-foreground',
          ].map((name) => [name, style.getPropertyValue(`--${name}`).trim()])
        ),
      },
      window.location.origin
    )
  }, [language, resolvedTheme])

  useEffect(() => {
    sendTheme()
    const observer = new MutationObserver(sendTheme)
    observer.observe(document.body, { attributes: true })
    observer.observe(document.documentElement, { attributes: true })
    return () => observer.disconnect()
  }, [sendTheme])

  return (
    <div className='relative flex h-full min-h-0 w-full flex-1 flex-col'>
      {dialogOpen &&
        createPortal(
          <div
            aria-hidden='true'
            className='pointer-events-none fixed inset-0 isolate z-[9999] bg-black/10 supports-backdrop-filter:backdrop-blur-xs'
          />,
          document.body
        )}
      <iframe
        key={userId}
        ref={attachFrame}
        data-newapi-canvas-frame
        src={src}
        title={title}
        // eslint-disable-next-line react/iframe-missing-sandbox
        sandbox='allow-scripts allow-same-origin allow-forms allow-popups allow-downloads'
        className={
          dialogOpen
            ? 'fixed inset-0 z-[10000] m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-0'
            : 'h-full min-h-0 w-full flex-1 border-0'
        }
        allow='clipboard-write; fullscreen'
        referrerPolicy='no-referrer'
        onLoad={sendTheme}
      />
    </div>
  )
}
