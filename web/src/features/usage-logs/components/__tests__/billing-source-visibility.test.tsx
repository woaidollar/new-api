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
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { api } from '@/lib/api'
import { ROLE } from '@/lib/roles'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { usageLogSchema } from '../../data/schema'
import { UsageLogs } from '../../index'
import { UsageLogsProvider, useUsageLogsContext } from '../usage-logs-provider'
import { UsageLogsTable } from '../usage-logs-table'

function LogsFixture({
  category = 'common',
}: {
  category?: 'common' | 'task'
}) {
  const { viewScope, setViewScope } = useUsageLogsContext()
  return (
    <>
      <button
        type='button'
        onClick={() => setViewScope(viewScope === 'all' ? 'self' : 'all')}
      >
        Switch scope
      </button>
      <UsageLogsTable logCategory={category} />
    </>
  )
}

async function renderLogs(props: {
  role: number
  enabledPlans: boolean[]
  activeSubscription: boolean
  empty?: boolean
  category?: 'common' | 'task'
  fullPage?: boolean
}) {
  useAuthStore
    .getState()
    .auth.setUser({ id: 1, username: 'tester', role: props.role })
  const records = ['wallet', 'subscription'].map((source, index) =>
    usageLogSchema.parse({
      id: index + 1,
      user_id: 1,
      created_at: 1788840000,
      type: 2,
      content: '',
      quota: 5000,
      other: JSON.stringify({ billing_source: source }),
    })
  )
  vi.spyOn(api, 'get').mockImplementation(async (url) => {
    let data: unknown = { quota: 0, rpm: 0, tpm: 0 }
    if (url === '/api/subscription/admin/plans') {
      data = props.enabledPlans.map((enabled) => ({ plan: { enabled } }))
    } else if (url === '/api/subscription/self') {
      data = {
        subscriptions: props.activeSubscription
          ? [{ subscription: { status: 'active' } }]
          : [],
        all_subscriptions: [{ subscription: { status: 'expired' } }],
      }
    } else if (
      url.startsWith('/api/task') ||
      url.startsWith('/api/log?') ||
      url.startsWith('/api/log/self?')
    ) {
      data = props.empty
        ? { items: [], total: 0 }
        : { items: records, total: records.length }
    } else if (url === '/api/group/') {
      data = []
    } else if (url === '/api/user/self/groups') {
      data = {}
    }
    return { data: { success: true, data } }
  })
  const root = createRootRoute()
  const auth = createRoute({ getParentRoute: () => root, id: '_authenticated' })
  const logs = createRoute({
    getParentRoute: () => auth,
    path: '/usage-logs/$section',
    component: props.fullPage
      ? UsageLogs
      : () => <LogsFixture category={props.category} />,
    validateSearch: (search: Record<string, unknown>) => search,
  })
  const router = createRouter({
    routeTree: root.addChildren([auth.addChildren([logs])]),
    history: createMemoryHistory({
      initialEntries: [`/usage-logs/${props.category ?? 'common'}`],
    }),
  })
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <UsageLogsProvider>
        <RouterProvider router={router} />
      </UsageLogsProvider>
    </QueryClientProvider>
  )
  if (props.empty) {
    await screen.findByText(
      props.category === 'task' ? 'No tasks today' : 'No usage logs today'
    )
  } else {
    await screen.findAllByText('$0.01')
  }
  await waitFor(() => expect(client.isFetching()).toBe(0))
  return client
}

afterEach(() => {
  cleanup()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  localStorage.clear()
})

test.each([{ enabledPlans: [] }, { enabledPlans: [false] }])(
  'hides the wallet icon in admin view when no plan is enabled but keeps the subscription marker ($enabledPlans)',
  async ({ enabledPlans }) => {
    await renderLogs({
      role: ROLE.ADMIN,
      enabledPlans,
      activeSubscription: true,
    })

    expect(
      screen.queryByRole('img', { name: 'Wallet' })
    ).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Subscription' })).toBeVisible()
  }
)

test('shows both source icons in admin view when any system plan is enabled', async () => {
  await renderLogs({
    role: ROLE.ADMIN,
    enabledPlans: [false, true],
    activeSubscription: false,
  })

  expect(screen.getByRole('img', { name: 'Wallet' })).toBeVisible()
  expect(screen.getByRole('img', { name: 'Subscription' })).toBeVisible()
})

test('integrates the common logs table into its page frame', async () => {
  await renderLogs({
    role: ROLE.ADMIN,
    enabledPlans: [true],
    activeSubscription: false,
  })

  const surface = screen
    .getByRole('table')
    .closest('[data-slot="data-table-surface"]')

  expect(surface).toHaveClass('rounded-none', 'border-0', 'bg-transparent')
})

test('keeps the subscription marker on a subscription-billed log for a user with only expired subscriptions', async () => {
  await renderLogs({
    role: ROLE.USER,
    enabledPlans: [true],
    activeSubscription: false,
  })

  expect(screen.queryByRole('img', { name: 'Wallet' })).not.toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Subscription' })).toBeVisible()
})

test('shows both source icons for a user with an active subscription', async () => {
  await renderLogs({
    role: ROLE.USER,
    enabledPlans: [],
    activeSubscription: true,
  })

  expect(screen.getByRole('img', { name: 'Wallet' })).toBeVisible()
  expect(screen.getByRole('img', { name: 'Subscription' })).toBeVisible()
})

test('uses personal subscriptions when an admin switches to only-self view', async () => {
  const user = userEvent.setup()
  const client = await renderLogs({
    role: ROLE.ADMIN,
    enabledPlans: [true],
    activeSubscription: false,
  })
  expect(screen.getByRole('img', { name: 'Wallet' })).toBeVisible()

  await user.click(screen.getByRole('button', { name: 'Switch scope' }))
  await waitFor(() => expect(client.isFetching()).toBe(0))
  expect(screen.queryByRole('img', { name: 'Wallet' })).not.toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Subscription' })).toBeVisible()

  await user.click(screen.getByRole('button', { name: 'Switch scope' }))
  expect(await screen.findByRole('img', { name: 'Wallet' })).toBeVisible()
})

test('keeps the common search controls, export and column options available on desktop', async () => {
  await renderLogs({
    role: ROLE.ADMIN,
    enabledPlans: [],
    activeSubscription: false,
  })
  expect(screen.getByPlaceholderText('Model Name')).toBeVisible()
  expect(screen.getByPlaceholderText('Token Name')).toBeVisible()
  expect(screen.getByRole('combobox', { name: 'Type' })).toBeVisible()
  for (const name of ['Search', 'Reset', 'Export', 'Options']) {
    expect(screen.getByRole('button', { name })).toBeVisible()
  }
  expect(screen.queryByPlaceholderText('Channel ID')).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Filter' }))
  expect(screen.getByPlaceholderText('Channel ID')).toBeVisible()
  expect(screen.getByPlaceholderText('Username')).toBeVisible()
  expect(screen.getByRole('combobox', { name: 'Group' })).toBeVisible()
})

test('empty task logs explain how to track a submitted task', async () => {
  await renderLogs({
    role: ROLE.USER,
    enabledPlans: [],
    activeSubscription: false,
    category: 'task',
    empty: true,
  })
  expect(
    screen.getByText(
      'After submitting a task, check its progress and result here.'
    )
  ).toBeVisible()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})

test.each([false, true])(
  'shows the date shortcut and clears filters for empty usage logs (mobile=%s)',
  async (mobile) => {
    const matchMedia = window.matchMedia.bind(window)
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      ...matchMedia(query),
      matches: mobile && query === '(max-width: 640px)',
    }))
    await renderLogs({
      role: ROLE.USER,
      enabledPlans: [],
      activeSubscription: false,
      empty: true,
    })
    expect(screen.queryAllByRole('columnheader')).toHaveLength(0)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('button', { name: 'View the last 24 hours' })
    )
    expect(
      await screen.findByText('No records match your filters')
    ).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(await screen.findByText('No usage logs today')).toBeVisible()
  }
)

test('the page header controls sensitive stats and switches to personal logs', async () => {
  const user = userEvent.setup()
  const client = await renderLogs({
    role: ROLE.ADMIN,
    enabledPlans: [],
    activeSubscription: false,
    fullPage: true,
  })
  expect(screen.getByRole('heading', { name: 'Usage Logs' })).toBeVisible()
  expect(screen.getByText('RPM')).toBeVisible()
  expect(screen.getByText('TPM')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Hide sensitive data' }))
  expect(screen.getAllByText('••••').length).toBeGreaterThan(0)
  await user.click(screen.getByRole('button', { name: 'Show sensitive data' }))
  await user.click(screen.getByRole('tab', { name: 'Only Mine' }))
  await waitFor(() => expect(client.isFetching()).toBe(0))
  expect(screen.queryByRole('columnheader', { name: 'Channel' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Filter' })).toBeNull()
  expect(screen.queryByPlaceholderText('Username')).toBeNull()
  expect(screen.getByRole('combobox', { name: 'Group' })).toBeVisible()
})
