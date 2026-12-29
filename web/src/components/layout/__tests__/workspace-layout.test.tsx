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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'

import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { LayoutProvider } from '@/context/layout-provider'
import { useAuthStore } from '@/stores/auth-store'

import { AppHeader } from '../components/app-header'
import { AppSidebar } from '../components/app-sidebar'
import { PageFooterPortal } from '../components/page-footer'
import { SectionPageLayout } from '../components/section-page-layout'

function renderWorkspace(
  children: React.ReactNode,
  persistentMobileRail = false
) {
  const client = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  useAuthStore.getState().auth.setUser({
    id: 1,
    username: 'preview',
    display_name: 'Preview User',
    role: 1,
  })
  const root = createRootRoute({
    component: () => (
      <QueryClientProvider client={client}>
        <LayoutProvider>
          <SidebarProvider persistentMobileRail={persistentMobileRail}>
            {children}
          </SidebarProvider>
        </LayoutProvider>
      </QueryClientProvider>
    ),
  })
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({ getParentRoute: () => root, path: '/profile' }),
    ]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  return render(<RouterProvider router={router} />)
}

afterEach(() => {
  cleanup()
  useAuthStore.getState().auth.reset()
  document.cookie = 'sidebar_state=; max-age=0; path=/'
  document.cookie = 'layout_collapsible=; max-age=0; path=/'
  vi.unstubAllGlobals()
})

it('places the sidebar toggle after the brand and removes the header account trigger', async () => {
  renderWorkspace(
    <AppHeader
      showConfigDrawer={false}
      showSearch={false}
      showNotifications={false}
    />
  )
  const brand = await screen.findByRole('link', { name: 'Go to home' })
  const toggle = screen.getByRole('button', { name: 'Toggle Sidebar' })
  expect(
    brand.compareDocumentPosition(toggle) & Node.DOCUMENT_POSITION_FOLLOWING
  ).toBeTruthy()
  expect(
    screen.queryByRole('button', { name: /Preview User/ })
  ).not.toBeInTheDocument()
})

it('keeps the account menu reachable in the footer after collapsing the desktop sidebar', async () => {
  renderWorkspace(
    <>
      <SidebarTrigger aria-label='Toggle navigation' />
      <AppSidebar />
    </>
  )
  const account = await screen.findByRole('button', { name: /Preview User/ })
  expect(account.closest('[data-sidebar="footer"]')).not.toBeNull()
  await userEvent.click(
    screen.getByRole('button', { name: 'Toggle navigation' })
  )
  await userEvent.click(screen.getByRole('button', { name: /Preview User/ }))
  expect(await screen.findByRole('menuitem', { name: 'Profile' })).toBeVisible()
  expect(screen.getByRole('menuitem', { name: 'Sign out' })).toBeVisible()
})

it('applies the workspace styling and keeps the account visible when opening the mobile drawer', async () => {
  vi.stubGlobal('innerWidth', 390)
  renderWorkspace(
    <>
      <SidebarTrigger aria-label='Toggle navigation' />
      <AppSidebar />
    </>
  )
  await userEvent.click(
    await screen.findByRole('button', { name: 'Toggle navigation' })
  )
  const drawer = await screen.findByRole('dialog', { name: 'Sidebar' })
  expect(drawer).toHaveClass('workspace-sidebar')
  expect(
    within(drawer).getByRole('button', { name: /Preview User/ })
  ).toBeVisible()
  await userEvent.keyboard('{Escape}')
  expect(
    screen.queryByRole('dialog', { name: 'Sidebar' })
  ).not.toBeInTheDocument()
})

it('allows cancelling sign out from the mobile account menu without leaving the sidebar', async () => {
  vi.stubGlobal('innerWidth', 390)
  renderWorkspace(
    <>
      <SidebarTrigger aria-label='Toggle navigation' />
      <AppSidebar />
    </>
  )
  await userEvent.click(
    await screen.findByRole('button', { name: 'Toggle navigation' })
  )
  await userEvent.click(screen.getByRole('button', { name: /Preview User/ }))
  await userEvent.click(
    await screen.findByRole('menuitem', { name: 'Sign out' })
  )
  const confirmation = await screen.findByRole('alertdialog', {
    name: 'Sign out',
  })
  await userEvent.click(
    within(confirmation).getByRole('button', { name: 'Cancel' })
  )
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  expect(screen.getByRole('dialog', { name: 'Sidebar' })).toBeVisible()
})

it('closes the mobile drawer after choosing a destination from the account menu', async () => {
  vi.stubGlobal('innerWidth', 390)
  renderWorkspace(
    <>
      <SidebarTrigger aria-label='Toggle navigation' />
      <AppSidebar />
    </>
  )
  await userEvent.click(
    await screen.findByRole('button', { name: 'Toggle navigation' })
  )
  await userEvent.click(screen.getByRole('button', { name: /Preview User/ }))
  await userEvent.click(
    await screen.findByRole('menuitem', { name: 'Profile' })
  )
  expect(
    screen.queryByRole('dialog', { name: 'Sidebar' })
  ).not.toBeInTheDocument()
})

it('keeps the logo accessible and hides the brand name when the desktop sidebar is collapsed', async () => {
  renderWorkspace(
    <AppHeader
      showConfigDrawer={false}
      showSearch={false}
      showNotifications={false}
    />
  )
  const brand = await screen.findByRole('link', { name: 'Go to home' })
  expect(within(brand).getByText('New API')).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }))
  expect(within(brand).queryByText('New API')).not.toBeInTheDocument()
  expect(within(brand).getByRole('img', { name: 'Logo' })).toBeVisible()
})

it('hides navigation at narrow widths and opens the full text menu on request', async () => {
  vi.stubGlobal('innerWidth', 700)
  renderWorkspace(
    <>
      <AppHeader
        showConfigDrawer={false}
        showSearch={false}
        showNotifications={false}
      />
      <AppSidebar />
    </>
  )
  await screen.findByRole('button', { name: 'Toggle Sidebar' })
  expect(
    screen.queryByRole('link', { name: 'Go to home' })
  ).not.toBeInTheDocument()
  expect(
    screen.queryByRole('link', { name: 'Playground' })
  ).not.toBeInTheDocument()
  await userEvent.click(
    screen.getAllByRole('button', { name: 'Toggle Sidebar' })[0]
  )
  const drawer = await screen.findByRole('dialog', { name: 'Sidebar' })
  expect(within(drawer).getByRole('link', { name: 'Playground' })).toBeVisible()
  expect(within(drawer).getByRole('link', { name: 'Go to home' })).toBeVisible()
  expect(within(drawer).getByText('New API')).toBeVisible()
  await userEvent.keyboard('{Escape}')
  expect(
    screen.queryByRole('dialog', { name: 'Sidebar' })
  ).not.toBeInTheDocument()
  expect(
    screen.queryByRole('link', { name: 'Playground' })
  ).not.toBeInTheDocument()
})

it('keeps icons and compacts the logo after a desktop toggle even with a saved offcanvas preference', async () => {
  document.cookie = 'layout_collapsible=offcanvas; path=/'
  renderWorkspace(
    <>
      <AppHeader
        showConfigDrawer={false}
        showSearch={false}
        showNotifications={false}
      />
      <AppSidebar />
    </>,
    true
  )
  const brand = await screen.findByRole('link', { name: 'Go to home' })
  await userEvent.click(
    screen.getAllByRole('button', { name: 'Toggle Sidebar' })[0]
  )
  expect(within(brand).queryByText('New API')).not.toBeInTheDocument()
  expect(
    screen
      .getByRole('link', { name: 'Playground' })
      .closest('[data-slot="sidebar"]')
  ).toHaveAttribute('data-collapsible', 'icon')
  await userEvent.click(
    screen.getAllByRole('button', { name: 'Toggle Sidebar' })[0]
  )
  expect(within(brand).getByText('New API')).toBeVisible()
})

it('shows only the three theme modes in appearance settings', async () => {
  renderWorkspace(<AppHeader showSearch={false} showNotifications={false} />)
  await userEvent.click(
    await screen.findByRole('button', { name: 'Open theme settings' })
  )
  expect(
    await screen.findByRole('radiogroup', { name: 'Select theme preference' })
  ).toBeVisible()
  expect(screen.getAllByRole('radio')).toHaveLength(3)
  expect(
    screen.queryByRole('radiogroup', { name: 'Select color preset' })
  ).not.toBeInTheDocument()
  expect(
    screen.queryByRole('button', {
      name: 'Reset all settings to default values',
    })
  ).not.toBeInTheDocument()
})

it('groups access links first and moves security and wallet under their new headings', async () => {
  renderWorkspace(<AppSidebar />)
  const access = await screen.findByRole('button', {
    name: 'Access & API Calls',
  })
  const group = access.closest('[data-sidebar="group"]') as HTMLElement
  expect(within(group).getByRole('link', { name: 'API Keys' })).toHaveAttribute(
    'href',
    '/keys'
  )
  expect(
    within(group).getByRole('link', { name: 'Usage Logs' })
  ).toHaveAttribute('href', '/usage-logs/common')
  const workspace = screen.getByRole('button', {
    name: 'Lightweight Creation',
  })
  expect(
    access.compareDocumentPosition(workspace) & Node.DOCUMENT_POSITION_FOLLOWING
  ).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Infinite Canvas' })).toHaveAttribute(
    'href',
    '/canvas'
  )
  const monitoring = screen
    .getByRole('button', { name: 'Status & Monitoring' })
    .closest('[data-sidebar="group"]') as HTMLElement
  expect(
    within(monitoring).getByRole('link', { name: 'Security & Access' })
  ).toBeVisible()
  const account = screen
    .getByRole('button', { name: 'Account & Funds' })
    .closest('[data-sidebar="group"]') as HTMLElement
  expect(
    within(account).getByRole('link', { name: 'Wallet / Top Up' })
  ).toHaveAttribute('href', '/wallet')
  expect(
    within(account).getByRole('link', { name: 'Invite Rewards' })
  ).toHaveAttribute('href', '/affiliate')
})

it('puts the title and content in one scroll region and keeps pagination in a separate end-aligned box', async () => {
  renderWorkspace(
    <SectionPageLayout fixedContent>
      <SectionPageLayout.Title>Scrollable page</SectionPageLayout.Title>
      <SectionPageLayout.Content>
        <p>Page content</p>
        <PageFooterPortal>
          <button type='button'>Next page</button>
        </PageFooterPortal>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
  const title = await screen.findByRole('heading', { name: 'Scrollable page' })
  const scroll = title.closest('[data-slot="section-page-scroll"]')
  expect(scroll).toHaveClass('overflow-y-auto')
  expect(scroll).toContainElement(screen.getByText('Page content'))
  const next = await screen.findByRole('button', { name: 'Next page' })
  expect(scroll).not.toContainElement(next)
  expect(next.closest('[data-slot="section-page-pagination"]')).toHaveClass(
    'self-end',
    'border'
  )
})

it('uses 25px page gutters and spacing between content sections', async () => {
  renderWorkspace(
    <SectionPageLayout>
      <SectionPageLayout.Title>Spaced page</SectionPageLayout.Title>
      <SectionPageLayout.Content>
        <section>First panel</section>
        <section>Second panel</section>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
  const panel = await screen.findByText('First panel')
  const content = panel.closest('[data-slot="section-page-content"]')
  expect(content).toHaveClass('px-[25px]', 'pb-[25px]', 'space-y-[25px]')
  expect(content).toContainElement(screen.getByText('Second panel'))
})

it('omits the page header and its spacing when no title, actions, or breadcrumb are provided', async () => {
  renderWorkspace(
    <SectionPageLayout>
      <SectionPageLayout.Content>
        <p>Wallet content</p>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )

  expect(await screen.findByText('Wallet content')).toBeVisible()
  expect(
    document.querySelector('[data-slot="section-page-header"]')
  ).not.toBeInTheDocument()
})
