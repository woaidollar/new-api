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
import { readFileSync } from 'node:fs'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { STATUS_QUERY_KEY } from '@/lib/status-query'

import { PublicHeader } from '../components/public-header'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('keeps the full wordmark readable as the home header scrolls from the black hero to content', async () => {
  const client = new QueryClient()
  client.setQueryData(STATUS_QUERY_KEY, {})
  client.setQueryData(['notice'], { success: true, data: '' })
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <PublicHeader /> }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  const { container } = render(
    <QueryClientProvider client={client}>
      <style>{readFileSync('src/styles/theme.css', 'utf8')}</style>
      <style>{readFileSync('src/styles/workspace-shell.css', 'utf8')}</style>
      <style>
        {readFileSync('src/features/home/gateway-home.css', 'utf8')}
      </style>
      <div className='gateway-home-shell'>
        <RouterProvider router={router} />
      </div>
    </QueryClientProvider>
  )
  const logo = await screen.findByRole('img', { name: 'PAXAPI' })
  const header = screen.getByRole('banner')
  expect(header).not.toHaveClass('public-nav-surface')
  const lettering = () =>
    getComputedStyle(logo).getPropertyValue('--brand-letter-color')
  expect(logo).toHaveAttribute('fill', 'var(--brand-letter-color)')
  expect(lettering()).toBe('#f4f5f7')

  vi.stubGlobal('scrollY', 120)
  fireEvent.scroll(window)
  expect(logo.closest('[data-compact]')).toHaveAttribute('data-compact', 'true')
  expect(screen.getByRole('img', { name: 'PAXAPI' })).toHaveAttribute(
    'width',
    '139'
  )
  expect(lettering()).toBe('#f4f5f7')

  logo
    .closest('.gateway-home-shell')
    ?.setAttribute('data-header-over-content', 'true')
  expect(lettering()).toBe('#303238')
  container.classList.add('dark')
  expect(lettering()).toBe('#f4f5f7')
  const darkHeader = getComputedStyle(header)
  expect(darkHeader.backgroundColor).toBe('var(--shell-background)')
  expect(darkHeader.getPropertyValue('--shell-background')).toBe('#14161a')
})
