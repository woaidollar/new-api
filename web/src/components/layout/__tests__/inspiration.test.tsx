import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { useSidebarData } from '@/hooks/use-sidebar-data'
import { Route } from '@/routes/_authenticated/inspiration'
import { Route as AssetCenterRoute } from '@/routes/_authenticated/asset-center'

const themeState = vi.hoisted(() => ({ value: 'light' }))

vi.mock('@/context/theme-provider', () => ({
  useTheme: () => ({ resolvedTheme: themeState.value }),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}))

it('links the online workspace to the inspiration page', () => {
  const { result } = renderHook(() => useSidebarData())
  const workspace = result.current.navGroups.find(
    (group) => group.id === 'chat'
  )
  expect(workspace?.items.map((item) => item.title)).toEqual([
    'Inspiration Studio',
    'Infinite Canvas',
    'Prompt Center',
  ])
  expect(workspace?.items).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        title: 'Inspiration Studio',
        url: '/inspiration',
      }),
    ])
  )
})

it('embeds the canvas creation page on the same origin', () => {
  const Page = Route.options.component
  if (!Page) throw new Error('Inspiration page is missing')
  render(<Page />)
  expect(screen.getByTitle('Inspiration Studio')).toHaveAttribute(
    'src',
    '/infinite-canvas/create?hostTheme=light'
  )
})

it('embeds the asset center in the online workspace', () => {
  const Page = AssetCenterRoute.options.component
  if (!Page) throw new Error('Asset center page is missing')
  render(<Page />)
  expect(screen.getByTitle('Prompt Center')).toHaveAttribute(
    'src',
    '/infinite-canvas/prompts?hostTheme=light'
  )
})

it('sends theme changes to the existing iframe without reloading it', () => {
  const Page = Route.options.component
  if (!Page) throw new Error('Inspiration page is missing')
  themeState.value = 'light'
  const { rerender } = render(<Page />)
  const frame = screen.getByTitle('Inspiration Studio') as HTMLIFrameElement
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
  expect(frame).toHaveAttribute('src', '/infinite-canvas/create?hostTheme=light')
  postMessage.mockRestore()
  themeState.value = 'light'
})

it('expands the iframe for dialogs only when the message comes from that frame', () => {
  const Page = Route.options.component
  if (!Page) throw new Error('Inspiration page is missing')
  render(<Page />)
  const frame = screen.getByTitle('Inspiration Studio') as HTMLIFrameElement
  const data = { type: 'newapi:canvas-dialog', open: true }
  fireEvent(window, new MessageEvent('message', { origin: window.location.origin, source: window, data }))
  expect(frame).not.toHaveClass('fixed')
  fireEvent(window, new MessageEvent('message', { origin: window.location.origin, source: frame.contentWindow, data }))
  expect(frame).toHaveClass('fixed')
  fireEvent(window, new MessageEvent('message', {
    origin: window.location.origin,
    source: frame.contentWindow,
    data: { ...data, open: false },
  }))
  expect(frame).not.toHaveClass('fixed')
})
