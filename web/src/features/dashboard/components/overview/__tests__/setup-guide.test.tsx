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
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'
import dayjs from '@/lib/dayjs'
import { formatQuota } from '@/lib/format'
import { STATUS_QUERY_KEY } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { Dashboard } from '../../../index'

vi.mock('@/context/theme-provider', () => ({
  useTheme: () => ({ resolvedTheme: 'light' }),
}))
vi.mock('@/context/theme-customization-provider', () => ({
  useThemeCustomization: () => ({ customization: {} }),
}))
vi.mock('@visactor/react-vchart', () => ({
  VChart: ({
    spec,
  }: {
    spec: {
      type: string
      yField?: string
      data: { values: Record<string, number>[] }[]
    }
  }) => (
    <div data-testid='chart'>
      {spec.type}{' '}
      {spec.yField &&
        spec.data[0].values.reduce(
          (sum, row) => sum + row[spec.yField ?? ''],
          0
        )}
    </div>
  ),
}))

const storageKey = 'dashboard_overview_setup_guide_expanded'
let rows: Record<string, unknown>[]
let client: QueryClient
let keyLookupError: Error | null
let checkedIn = false

beforeEach(() => {
  window.localStorage.clear()
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  useAuthStore.getState().auth.setUser({
    id: 1,
    username: 'dashboard-user',
    role: 1,
    quota: 1000000,
    used_quota: 1000,
    request_count: 1,
  })
  client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  keyLookupError = null
  rows = []
  checkedIn = false
  vi.spyOn(api, 'get').mockImplementation(async (url) => {
    if (url.startsWith('/api/user/checkin?month=')) {
      const records =
        checkedIn && url.endsWith(dayjs().format('YYYY-MM'))
          ? [
              {
                checkin_date: dayjs().format('YYYY-MM-DD'),
                quota_awarded: 500000,
              },
            ]
          : []
      return {
        data: {
          success: true,
          data: {
            enabled: true,
            stats: {
              checked_in_today: checkedIn,
              total_checkins: checkedIn ? 1 : 0,
              total_quota: checkedIn ? 500000 : 0,
              checkin_count: records.length,
              records,
            },
          },
        },
      }
    }
    switch (url) {
      case '/api/user/self':
        return { data: { success: true, data: { id: 1, quota: 1500000 } } }
      case '/api/token/?p=1&size=10':
        if (keyLookupError) throw keyLookupError
        return {
          data: {
            success: true,
            data: {
              items: [{ id: 1, name: 'App key', key: 'masked', status: 1 }],
            },
          },
        }
      case '/api/status':
        return {
          data: {
            data: {
              api_info_enabled: false,
              announcements_enabled: false,
              faq_enabled: false,
              uptime_kuma_enabled: false,
            },
          },
        }
      case '/api/user/models':
        return { data: { success: true, data: ['gpt-4o-mini'] } }
      case '/api/data/perf-metrics/summary':
        return { data: { success: true, data: { models: [], summary: null } } }
      case '/api/data':
      case '/api/data/self':
        return {
          data: {
            success: true,
            data: rows.map((row) => ({ created_at: 1700000000, ...row })),
          },
        }
      default:
        throw new Error(`Unexpected dashboard request: ${url}`)
    }
  })
})

afterEach(() => {
  cleanup()
  client.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  window.localStorage.clear()
})

async function renderOverview(section = 'overview') {
  const root = createRootRoute()
  const authenticated = createRoute({
    getParentRoute: () => root,
    id: '_authenticated',
  })
  const page = createRoute({
    getParentRoute: () => authenticated,
    path: 'dashboard/$section',
    component: Dashboard,
  })
  const router = createRouter({
    routeTree: root.addChildren([authenticated.addChildren([page])]),
    history: createMemoryHistory({ initialEntries: [`/dashboard/${section}`] }),
  })
  await router.load()
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

it.each(['expanded', 'collapsed'])(
  'omits onboarding and recommendations even with a saved %s guide preference',
  async (preference) => {
    window.localStorage.setItem(storageKey, preference)
    useAuthStore
      .getState()
      .auth.setUser({ id: 1, username: 'new-user', role: 1 })
    await renderOverview()
    expect(
      await screen.findByRole('heading', { name: 'Dashboard' })
    ).toBeVisible()
    expect(screen.getByText('Welcome, new-user')).toBeVisible()
    for (const text of [
      'Build on your API gateway in minutes',
      'First API request',
      'Recommended actions',
      'Keep the platform ready',
      'Setup guide',
      'Show setup guide',
    ]) {
      expect(screen.queryByText(text)).not.toBeInTheDocument()
    }
    expect(api.get).not.toHaveBeenCalledWith('/api/user/models')
    expect(
      client
        .getQueryCache()
        .find({ queryKey: ['dashboard', 'overview', 'api-keys'] })
    ).toBeUndefined()
  }
)

it('shows lifetime spending before recent usage without a balance dialog', async () => {
  await renderOverview()
  const dashboard = await screen.findByRole('heading', { name: 'Dashboard' })
  const wallet = screen.getByRole('heading', { name: 'Personal wallet' })
  const link = screen.getByRole('link', { name: 'Go to wallet' })
  const balance = screen.getByText('Available Balance')
  const history = screen.getByText('Historical Usage').closest('div')
  const header = dashboard.closest('header')
  expect(header).toContainElement(wallet)
  expect(header).toContainElement(link)
  expect(header).toContainElement(balance)
  expect(link).toHaveAttribute('href', '/wallet')
  expect(header).toContainElement(history)
  expect(history).toHaveTextContent(formatQuota(1000))
  expect(history?.nextElementSibling).toContainElement(
    screen.getByText('Last 24h usage')
  )
  expect(balance.closest('button')).toBeNull()
  expect(screen.queryByRole('button', { name: 'Usage at a glance' })).toBeNull()
})

it('stacks panels on mobile and separates the desktop columns', async () => {
  const { container } = await renderOverview()
  expect(container.querySelector('[data-slot="overview-panels"]')).toHaveClass(
    'flex-col',
    'xl:grid'
  )
})

it('checks in from the dashboard, refreshes the wallet and shows the calendar', async () => {
  client.setQueryData(STATUS_QUERY_KEY, { checkin_enabled: true })
  vi.spyOn(api, 'post').mockImplementation(async (url) => {
    if (url !== '/api/user/checkin') throw new Error('Unexpected request')
    checkedIn = true
    return { data: { success: true, data: { quota_awarded: 500000 } } }
  })
  await renderOverview()
  const action = await screen.findByRole('button', { name: 'Check in now' })
  const sidebar = screen.getByRole('complementary')
  expect(sidebar.querySelector('h3')).toHaveTextContent('Daily Check-in')
  fireEvent.click(action)
  expect(
    await screen.findByRole('button', { name: 'Checked in' })
  ).toBeDisabled()
  expect(screen.getByText(formatQuota(1500000))).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'View details' }))
  expect(
    await screen.findByRole('dialog', { name: 'Daily Check-in' })
  ).toHaveTextContent('Total check-ins')
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
  expect(
    await screen.findByText(dayjs().subtract(1, 'month').format('YYYY-MM'))
  ).toBeVisible()
})

it('keeps endpoints and announcements together under the ranking when check-in is disabled', async ({
  onTestFinished,
}) => {
  // Base UI checks the announcement dialog's scroll animations in the browser.
  if (!('getAnimations' in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, 'getAnimations', {
      configurable: true,
      value: () => [],
    })
    onTestFinished(() => {
      Reflect.deleteProperty(HTMLElement.prototype, 'getAnimations')
    })
  }
  client.setQueryData(STATUS_QUERY_KEY, {
    api_info_enabled: true,
    api_info: [
      {
        route: 'Primary',
        url: 'https://api.example.com/v1',
        color: 'blue',
        description: 'Global',
      },
    ],
    announcements_enabled: true,
    announcements: [{ id: 1, content: 'Scheduled maintenance' }],
    faq_enabled: true,
    uptime_kuma_enabled: true,
  })
  await renderOverview()
  const sidebar = await screen.findByRole('complementary')
  const endpoints = screen.getByRole('heading', { name: 'API endpoints' })
  const ranking = screen.getByRole('heading', {
    name: 'Model spending ranking',
  })
  expect(sidebar.querySelector('h3')).toBe(ranking)
  expect(screen.queryByText('Daily Check-in')).toBeNull()
  expect(api.get).not.toHaveBeenCalledWith(
    expect.stringContaining('/api/user/checkin')
  )
  expect(sidebar).toContainElement(ranking)
  expect(endpoints).toHaveClass('text-sm')
  expect(ranking).toHaveClass('text-sm')
  const endpointCard = endpoints.closest('section')
  expect(endpointCard).toContainElement(
    screen.getByText('https://api.example.com/v1')
  )
  expect(endpointCard).not.toContainElement(ranking)
  const announcement = screen.getByText('Scheduled maintenance')
  expect(sidebar).toContainElement(announcement)
  expect(endpointCard?.parentElement).toContainElement(announcement)
  expect(endpointCard?.parentElement).not.toContainElement(ranking)
  expect(screen.getByRole('button', { name: 'FAQ' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Service status' })).toBeVisible()
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(announcement)
  expect(
    await screen.findByRole('dialog', { name: 'Announcement Details' })
  ).toBeVisible()
})

it('shows the seven usage metrics and ranks models by summed quota', async () => {
  rows = [
    {
      model_name: 'alpha',
      quota: 20,
      count: 3,
      token_used: 41,
      cache_read_tokens: 12,
    },
    {
      model_name: 'beta',
      quota: 40,
      count: 2,
      token_used: 17,
      cache_creation_tokens: 9,
    },
    { model_name: 'alpha', quota: 40, count: 1, token_used: 15 },
  ]
  await renderOverview()
  expect(await screen.findByText('60%')).toBeVisible()
  expect(screen.getByText('40%')).toBeVisible()
  expect(screen.getByRole('button', { name: /Requests.*6/ })).toBeVisible()
  for (const title of [
    'Cache Read',
    'Cache Write',
    'Average RPM',
    'Average TPM',
  ]) {
    expect(screen.getByText(title)).toBeVisible()
  }
  expect(screen.queryByText('Performance health')).toBeNull()
  expect(screen.queryByRole('tab', { name: 'User Analytics' })).toBeNull()
  expect(screen.getByRole('tab', { name: 'Flow' })).toBeVisible()
  expect(await screen.findByTestId('chart')).toHaveTextContent('area 100')
  fireEvent.click(screen.getByRole('button', { name: /Token usage.*73/ }))
  expect(screen.getByTestId('chart')).toHaveTextContent('area 73')
  fireEvent.click(screen.getByRole('button', { name: /Requests.*6/ }))
  expect(screen.getByTestId('chart')).toHaveTextContent('area 6')
  expect(screen.getByText('Call Count Distribution')).toBeVisible()
  expect(screen.getByText('Call Count Ranking')).toBeVisible()
})

it('keeps the wallet personal when an admin sees platform usage and performance', async () => {
  useAuthStore
    .getState()
    .auth.setUser({ id: 2, username: 'operator', role: 10 })
  await renderOverview()
  expect(await screen.findByText('Performance health')).toBeVisible()
  expect(screen.getByRole('tab', { name: 'User Analytics' })).toBeVisible()
  expect(api.get).toHaveBeenCalledWith('/api/data', expect.anything())
  expect(api.get).toHaveBeenCalledWith(
    '/api/data/self',
    expect.objectContaining({
      params: expect.objectContaining({ default_time: 'hour' }),
    })
  )
  expect(await screen.findByText('No model calls in this period')).toBeVisible()
  expect(
    screen.getByText(
      'Models will be ranked by spending once charges are recorded.'
    )
  ).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull()
  expect(screen.queryByText(/demo data/i)).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /Token usage/ }))
  expect(
    screen.getByText(
      'After an API call, token usage by model will appear here.'
    )
  ).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: /Requests.*0/ }))
  expect(
    screen.getByText(
      'After an API call, request counts by model will appear here.'
    )
  ).toBeVisible()
})

it('offers a reset for an empty custom date range and restores the normal empty state', async () => {
  await renderOverview()
  expect(await screen.findByText('No model calls in this period')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Day' }))
  expect(await screen.findByText('No model calls in this period')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Filter' }))
  fireEvent.click(await screen.findByRole('button', { name: '1 Day' }))
  fireEvent.click(screen.getByRole('button', { name: 'Apply Filters' }))
  expect(await screen.findByText('No calls match your filters')).toBeVisible()
  expect(screen.getByText('No rankings match your filters')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(await screen.findByText('No model calls in this period')).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull()
})

it('keeps the models URL and reloads usage with the selected time buckets', async () => {
  await renderOverview('models')
  expect(
    await screen.findByRole('heading', { name: 'Dashboard' })
  ).toBeVisible()
  expect(screen.getByRole('button', { name: 'Filter' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Preferences' })).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Day' }))
  expect(api.get).toHaveBeenCalledWith(
    '/api/data/self',
    expect.objectContaining({
      params: expect.objectContaining({ default_time: 'day' }),
    })
  )
  expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute(
    'aria-pressed',
    'true'
  )
})
