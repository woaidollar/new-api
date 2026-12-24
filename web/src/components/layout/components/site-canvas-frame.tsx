import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'

import { useTheme } from '@/context/theme-provider'

type SiteCanvasFrameProps = {
  path:
    | '/infinite-canvas/create'
    | '/infinite-canvas/canvas'
    | '/infinite-canvas/prompts'
  title: string
}

export function SiteCanvasFrame({ path, title }: SiteCanvasFrameProps) {
  const { resolvedTheme } = useTheme()
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage || i18n.language || 'en'
  const [initialLanguage] = useState(language)
  const frame = useRef<HTMLIFrameElement>(null)
  const [initialTheme] = useState(resolvedTheme)
  const [initialProject] = useState(() => {
    const id = new URLSearchParams(window.location.search).get('project')
    return path === '/infinite-canvas/canvas' && id && /^[\w-]{1,128}$/.test(id)
      ? id
      : null
  })
  const [initialSession] = useState(() => {
    const id = new URLSearchParams(window.location.search).get('session')
    return path === '/infinite-canvas/create' && id && id.length <= 256
      ? id
      : null
  })
  const [dialogOpen, setDialogOpen] = useState(false)

  useLayoutEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.origin === window.location.origin &&
        event.source === frame.current?.contentWindow &&
        event.data?.type === 'newapi:canvas-session' &&
        path === '/infinite-canvas/create'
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
        path === '/infinite-canvas/canvas'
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
  }, [path])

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
        ref={frame}
        data-newapi-canvas-frame
        src={`${path}${initialProject ? `/${initialProject}` : ''}?${new URLSearchParams(
          {
            hostTheme: initialTheme,
            hostLanguage: initialLanguage,
            ...(initialSession ? { session: initialSession } : {}),
          }
        )}`}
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
