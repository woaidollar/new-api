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
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'
import { STATUS_QUERY_KEY } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { PublicHeader } from '../components/public-header'

afterEach(() => {
  vi.restoreAllMocks()
  useSystemConfigStore.getState().setLoading(true)
  useAuthStore.getState().auth.reset('idle')
})

function renderHeader(register = true) {
  useSystemConfigStore.getState().setLoading(false)
  useAuthStore.getState().auth.reset()
  const client = new QueryClient()
  client.setQueryData(STATUS_QUERY_KEY, { register_enabled: register })
  client.setQueryData(['notice'], { success: true, data: '' })
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <PublicHeader /> }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  return router
}

it('keeps a single sign-in trigger outside collapsed navigation and switches forms in place', async () => {
  const user = userEvent.setup()
  const router = renderHeader()
  const trigger = await screen.findByRole('button', { name: 'Sign in/Sign up' })
  expect(trigger.closest('.hidden, .lg\\:hidden')).toBeNull()
  expect(trigger).toHaveClass('shrink-0')
  await user.click(trigger)
  const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
  expect(document.querySelector('[data-slot="dialog-overlay"]')).toHaveClass(
    'supports-backdrop-filter:backdrop-blur-xs'
  )
  expect(await within(dialog).findByRole('textbox')).toBeVisible()
  await user.click(within(dialog).getByRole('button', { name: 'Sign up' }))
  expect(
    await within(dialog).findByRole('button', { name: 'Create account' })
  ).toBeVisible()
  expect(router.state.location.pathname).toBe('/')
  await user.keyboard('{Escape}')
  expect(screen.getByRole('dialog', { name: 'Create an account' })).toBeVisible()
  await user.click(within(dialog).getByRole('button', { name: 'Close' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  await user.click(trigger)
  expect(await screen.findByRole('dialog', { name: 'Sign in' })).toBeVisible()
})

it('offers only sign-in when registration is disabled', async () => {
  const user = userEvent.setup()
  renderHeader(false)
  await user.click(await screen.findByRole('button', { name: 'Sign in' }))
  const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
  expect(within(dialog).queryByRole('button', { name: 'Sign up' })).toBeNull()
})

it('returns to the login form in the same dialog after registration', async () => {
  const user = userEvent.setup()
  vi.spyOn(api, 'post').mockResolvedValue({ data: { success: true } })
  const router = renderHeader()
  await user.click(
    await screen.findByRole('button', { name: 'Sign in/Sign up' })
  )
  const dialog = within(await screen.findByRole('dialog'))
  await user.click(dialog.getByRole('button', { name: 'Sign up' }))
  await user.type(
    await dialog.findByRole('textbox', { name: 'Username' }),
    'example'
  )
  await user.type(dialog.getByLabelText('Password'), 'Sample-2026!')
  await user.type(dialog.getByLabelText('Confirm password'), 'Sample-2026!')
  await user.click(dialog.getByRole('button', { name: 'Create account' }))
  expect(
    await dialog.findByRole('textbox', { name: 'Username or Email' })
  ).toBeVisible()
  expect(router.state.location.pathname).toBe('/')
})

it('opens password recovery and returns to sign-in in the same dialog', async () => {
  const user = userEvent.setup()
  const router = renderHeader()
  await user.click(await screen.findByRole('button', { name: 'Sign in/Sign up' }))
  const dialog = within(await screen.findByRole('dialog'))
  await user.click(await dialog.findByRole('button', { name: 'Forgot password?' }))
  expect(await dialog.findByRole('button', { name: 'Send reset email' })).toBeVisible()
  await user.click(dialog.getByRole('button', { name: 'Back to login' }))
  expect(await dialog.findByRole('textbox', { name: 'Username or Email' })).toBeVisible()
  expect(router.state.location.pathname).toBe('/')
})
