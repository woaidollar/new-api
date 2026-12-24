import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { useSidebarData } from '@/hooks/use-sidebar-data'
import { Route as AssetCenterRoute } from '@/routes/_authenticated/asset-center'
import { Route } from '@/routes/_authenticated/inspiration'

const themeState = vi.hoisted(() => ({ value: 'light', language: 'en' }))

vi.mock('@/context/theme-provider', () => ({
  useTheme: () => ({ resolvedTheme: themeState.value }),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      get resolvedLanguage() {
        return themeState.language
      },
    },
  }),
}))

it('links the online workspace to the inspiration page', () => {
  const { result } = renderHook(() => useSidebarData())
  const workspace = result.current.navGroups.find(
    (group) => group.id === 'chat'
  )
  expect(workspace?.items.map((item) => item.title)).toEqual([
    'Creative Studio',
    'Infinite Canvas',
    'Prompt Library',
  ])
  expect(workspace?.items).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        title: 'Creative Studio',
        url: '/inspiration',
      }),
    ])
  )
})

it('embeds the canvas creation page on the same origin', () => {
  const Page = Route.options.component
  if (!Page) throw new Error('Inspiration page is missing')
  render(<Page />)
  expect(screen.getByTitle('Creative Studio')).toHaveAttribute(
    'src',
    '/infinite-canvas/create?hostTheme=light&hostLanguage=en'
  )
})

it('embeds the asset center in the online workspace', () => {
  const Page = AssetCenterRoute.options.component
  if (!Page) throw new Error('Asset center page is missing')
  render(<Page />)
  expect(screen.getByTitle('Prompt Library')).toHaveAttribute(
    'src',
    '/infinite-canvas/prompts?hostTheme=light&hostLanguage=en'
  )
})

it('sends theme changes to the existing iframe without reloading it', () => {
  const Page = Route.options.component
  if (!Page) throw new Error('Inspiration page is missing')
  themeState.value = 'light'
  const { rerender } = render(<Page />)
  const frame = screen.getByTitle('Creative Studio') as HTMLIFrameElement
  const target = frame.contentWindow
  if (!target) throw new Error('Iframe window is missing')
  const postMessage = vi.spyOn(target, 'postMessage')
  fireEvent.load(frame)
  expect(postMessage).toHaveBeenCalledWith(
    { type: 'newapi:canvas-theme', theme: 'light' },
    window.location.origin
  )
  themeState.value = 'dark'
  rerender(<Page />)
  expect(postMessage).toHaveBeenCalledWith(
    { type: 'newapi:canvas-theme', theme: 'dark' },
    window.location.origin
  )
  expect(frame).toHaveAttribute(
    'src',
    '/infinite-canvas/create?hostTheme=light&hostLanguage=en'
  )
  postMessage.mockRestore()
  themeState.value = 'light'
})

it('expands the iframe for dialogs only when the message comes from that frame', () => {
  const Page = Route.options.component
  if (!Page) throw new Error('Inspiration page is missing')
  render(<Page />)
  const frame = screen.getByTitle('Creative Studio') as HTMLIFrameElement
  const data = { type: 'newapi:canvas-dialog', open: true }
  fireEvent(
    window,
    new MessageEvent('message', {
      origin: window.location.origin,
      source: window,
      data,
    })
  )
  expect(frame).not.toHaveClass('fixed')
  fireEvent(
    window,
    new MessageEvent('message', {
      origin: window.location.origin,
      source: frame.contentWindow,
      data,
    })
  )
  expect(frame).toHaveClass('fixed')
  fireEvent(
    window,
    new MessageEvent('message', {
      origin: window.location.origin,
      source: frame.contentWindow,
      data: { ...data, open: false },
    })
  )
  expect(frame).not.toHaveClass('fixed')
})

it('sends language changes without reloading the canvas iframe', () => {
  const Page = Route.options.component
  if (!Page) throw new Error('Inspiration page is missing')
  themeState.language = 'zhTW'
  const { rerender } = render(<Page />)
  const frame = screen.getByTitle('Creative Studio') as HTMLIFrameElement
  const target = frame.contentWindow
  if (!target) throw new Error('Iframe window is missing')
  const postMessage = vi.spyOn(target, 'postMessage')
  themeState.language = 'fr'
  rerender(<Page />)
  expect(postMessage).toHaveBeenCalledWith(
    { type: 'newapi:canvas-language', language: 'fr' },
    window.location.origin
  )
  expect(frame).toHaveAttribute(
    'src',
    '/infinite-canvas/create?hostTheme=light&hostLanguage=zhTW'
  )
  postMessage.mockRestore()
  themeState.language = 'en'
})
