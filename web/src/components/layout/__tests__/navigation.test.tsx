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
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { afterEach, expect, it, vi as vitest } from 'vitest'

import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import en from '@/i18n/locales/en.json'
import fr from '@/i18n/locales/fr.json'
import ja from '@/i18n/locales/ja.json'
import ru from '@/i18n/locales/ru.json'
import vi from '@/i18n/locales/vi.json'
import zhTW from '@/i18n/locales/zh-TW.json'
import zh from '@/i18n/locales/zh.json'

import { NavGroup } from '../components/nav-group'

afterEach(() => {
  cleanup()
  vitest.unstubAllGlobals()
})

it('uses a hamburger for a hidden narrow-screen menu and an X while it is open', async () => {
  vitest.stubGlobal('innerWidth', 390)
  render(
    <SidebarProvider>
      <SidebarTrigger />
    </SidebarProvider>
  )
  const toggle = screen.getByRole('button', { name: 'Toggle Sidebar' })
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(toggle.querySelector('.lucide-menu')).not.toBeNull()
  const user = userEvent.setup()
  await user.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(toggle.querySelector('.lucide-x')).not.toBeNull()
  await user.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(toggle.querySelector('.lucide-menu')).not.toBeNull()
})

it('allows a section to collapse by keyboard and keeps links reachable in icon mode', async () => {
  const root = createRootRoute({
    component: () => (
      <SidebarProvider>
        <SidebarTrigger />
        <NavGroup
          title='General'
          items={[{ title: 'Overview', url: '/dashboard' }]}
        />
      </SidebarProvider>
    ),
  })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  const heading = await screen.findByRole('button', { name: 'General' })
  const user = userEvent.setup()
  expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute(
    'href',
    '/dashboard'
  )
  heading.focus()
  await user.keyboard('{Enter}')
  expect(heading).toHaveAttribute('aria-expanded', 'false')
  await waitFor(() =>
    expect(
      screen.queryByRole('link', { name: 'Overview' })
    ).not.toBeInTheDocument()
  )
  const toggle = screen.getByRole('button', { name: 'Toggle Sidebar' })
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(toggle.querySelector('.lucide-panel-left-close')).not.toBeNull()
  await user.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(toggle.querySelector('.lucide-panel-left-open')).not.toBeNull()
  expect(await screen.findByRole('link', { name: 'Overview' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Toggle Sidebar' }))
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(toggle.querySelector('.lucide-panel-left-close')).not.toBeNull()
  expect(heading).toHaveAttribute('aria-expanded', 'false')
  await user.click(heading)
  expect(await screen.findByRole('link', { name: 'Overview' })).toBeVisible()
})

it('loads the new navigation translations and switches between Chinese and English', async () => {
  const resources = { zh, en, 'zh-TW': zhTW, fr, ja, ru, vi }
  const keys = [
    'Access & API Calls',
    'Creative Workspace',
    'Infinite Canvas',
    'Status & Monitoring',
    'Account & Funds',
    'Wallet / Top Up',
    'Invite Rewards',
  ]
  const i18n = createInstance()
  await i18n.init({ resources, lng: 'zh', fallbackLng: false })
  expect(keys.map((key) => i18n.t(key))).toEqual([
    '接入与调用',
    '创作工作区',
    '无限画布',
    '状态与监控',
    '账户与资金',
    '钱包/充值',
    '邀请有礼',
  ])
  for (const language of Object.keys(resources)) {
    await i18n.changeLanguage(language)
    for (const key of keys) expect(i18n.exists(key)).toBe(true)
  }
  await i18n.changeLanguage('en')
  expect(keys.map((key) => i18n.t(key))).toEqual(keys)
  await i18n.changeLanguage('zh')
  expect(i18n.t('Infinite Canvas')).toBe('无限画布')
})
