import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterContextProvider,
} from '@tanstack/react-router'
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { WorkspaceOutlet } from '@/components/layout/components/site-canvas-frame'
import { useSidebarData } from '@/hooks/use-sidebar-data'
import { Route as AssetCenterRoute } from '@/routes/_authenticated/asset-center'
import { Route as CanvasRoute } from '@/routes/_authenticated/canvas'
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

async function workspace(initial = '/inspiration') {
  const root = createRootRoute()
  const routeTree = root.addChildren([
    createRoute({
      getParentRoute: () => root,
      path: '/inspiration',
      staticData: Route.options.staticData,
    }),
    createRoute({
      getParentRoute: () => root,
      path: '/canvas',
      staticData: CanvasRoute.options.staticData,
    }),
    createRoute({
      getParentRoute: () => root,
      path: '/asset-center',
      staticData: AssetCenterRoute.options.staticData,
    }),
  ])
  const history = createMemoryHistory({ initialEntries: [initial] })
  const router = createRouter({ routeTree, history })
  await router.load()
  const Page = () => (
    <RouterContextProvider router={router}>
      <WorkspaceOutlet />
    </RouterContextProvider>
  )
  return { Page, router }
}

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

it('embeds the canvas creation page on the same origin', async () => {
  const { Page } = await workspace()
  render(<Page />)
  expect(screen.getByTitle('Creative Studio')).toHaveAttribute(
    'src',
    '/infinite-canvas/create?hostTheme=light&hostLanguage=en'
  )
})

it('embeds the asset center in the online workspace', async () => {
  const { Page } = await workspace('/asset-center')
  render(<Page />)
  expect(screen.getByTitle('Prompt Library')).toHaveAttribute(
    'src',
    '/infinite-canvas/prompts?hostTheme=light&hostLanguage=en'
  )
})

it('sends theme changes to the existing iframe without reloading it', async () => {
  const { Page } = await workspace()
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

it('expands the iframe for dialogs only when the message comes from that frame', async () => {
  const { Page } = await workspace()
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

it('sends language changes without reloading the canvas iframe', async () => {
  const { Page } = await workspace()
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

it('reuses the workspace iframe for navigation and browser history', async () => {
  const { Page, router } = await workspace('/canvas?project=abc-12')
  render(<Page />)
  const frame = screen.getByTitle('Infinite Canvas') as HTMLIFrameElement
  const src = '/infinite-canvas/canvas/abc-12?hostTheme=light&hostLanguage=en'
  expect(frame).toHaveAttribute('src', src)
  const target = frame.contentWindow
  if (!target) throw new Error('Iframe window is missing')
  const post = vi.spyOn(target, 'postMessage')
  async function changeRoute(change: () => void, title: string) {
    post.mockClear()
    await act(async () => {
      change()
      await router.load()
    })
    expect(screen.getByTitle(title)).toBe(frame)
    expect(frame.contentWindow).toBe(target)
    expect(frame).toHaveAttribute('src', src)
    expect(post).toHaveBeenCalledWith(
      { type: 'newapi:canvas-navigate' },
      window.location.origin
    )
  }
  await changeRoute(() => router.history.push('/canvas'), 'Infinite Canvas')
  await changeRoute(
    () => router.history.push('/asset-center'),
    'Prompt Library'
  )
  await changeRoute(
    () => router.history.push('/inspiration?session=42'),
    'Creative Studio'
  )
  await changeRoute(() => router.history.back(), 'Prompt Library')
  await changeRoute(() => router.history.forward(), 'Creative Studio')
  post.mockRestore()
})
