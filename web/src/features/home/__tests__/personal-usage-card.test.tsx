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
  createRootRoute,
  createRouter,
  createMemoryHistory,
  RouterProvider,
} from '@tanstack/react-router'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, expect, test, vi } from 'vitest'

import en from '@/i18n/locales/en.json'
import zh from '@/i18n/locales/zh.json'
import { api } from '@/lib/api'
import {
  useSystemConfigStore,
  DEFAULT_CURRENCY_CONFIG,
} from '@/stores/system-config-store'

import { PersonalUsageCard } from '../components/personal-usage-card'

const initialConfig = useSystemConfigStore.getState().config
const clients: QueryClient[] = []
afterEach(() => {
  cleanup()
  clients.forEach((client) => client.clear())
  clients.length = 0
  useSystemConfigStore.setState({ config: initialConfig })
  vi.restoreAllMocks()
})
const models = ['gpt-5.6-sol', 'claude-opus-4-8', 'gpt-5.6-terra'].map(
  (name, index) => ({
    id: index,
    model_name: name,
    quota_type: 0,
    model_ratio: 1,
    completion_ratio: 5,
    enable_groups: ['standard'],
  })
)

async function mount(authenticated = false) {
  useSystemConfigStore.setState({
    config: {
      ...initialConfig,
      currency: { ...DEFAULT_CURRENCY_CONFIG, quotaDisplayType: 'USD' },
    },
  })
  const language = createInstance()
  await language.init({ lng: 'en', fallbackLng: 'en', resources: { en, zh } })
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  clients.push(client)
  const root = createRootRoute({
    component: () => <PersonalUsageCard isAuthenticated={authenticated} />,
  })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <I18nextProvider i18n={language}>
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nextProvider>
  )
  return language
}

function mockRequests() {
  return vi.spyOn(api, 'get').mockImplementation(async (url) => {
    if (url === '/api/pricing') {
      return {
        data: {
          success: true,
          data: models,
          vendors: [],
          group_ratio: { standard: 1 },
        },
      }
    }
    if (url === '/api/data/self') {
      return {
        data: {
          success: true,
          data: [
            {
              model_name: 'my-private-model',
              count: 4,
              token_used: 2000,
              quota: 500000,
            },
          ],
        },
      }
    }
    return { data: { success: true, data: {} } }
  })
}

test('guest sees clearly labeled simulated usage at site prices and never requests private usage', async () => {
  const request = mockRequests()
  const language = await mount()
  const table = await screen.findByRole('table', {
    name: 'Usage and cost details',
  })
  expect(within(table).getByText('gpt-5.6-sol')).toBeInTheDocument()
  expect(within(table).getByText('$0.5472')).toBeInTheDocument()
  expect(screen.getByText('$4.2984')).toBeInTheDocument()
  expect(screen.getByText('65')).toBeInTheDocument()
  expect(screen.getByText('1.2M')).toBeInTheDocument()
  expect(
    screen.getByText(/Simulated usage calculated at current site prices/)
  ).toBeInTheDocument()
  expect(request.mock.calls.some(([url]) => url === '/api/data/self')).toBe(
    false
  )
  await act(async () => {
    useSystemConfigStore.setState({
      config: {
        ...initialConfig,
        currency: {
          ...DEFAULT_CURRENCY_CONFIG,
          quotaDisplayType: 'CNY',
          usdExchangeRate: 7,
        },
      },
    })
  })
  expect(screen.getByText('¥30.0888')).toBeInTheDocument()
  await act(() => language.changeLanguage('zh'))
  expect(
    screen.getByRole('heading', { name: '使用与费用明细' })
  ).toBeInTheDocument()
})

test('signed-in user sees actual account totals without simulated data or invented success rate', async () => {
  mockRequests()
  await mount(true)
  expect(await screen.findByText('my-private-model')).toBeInTheDocument()
  expect(screen.queryByText('gpt-5.6-sol')).not.toBeInTheDocument()
  expect(screen.queryByText('100%')).not.toBeInTheDocument()
  expect(
    screen.getByText('Private account data · Last 3 days')
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /View usage logs/ })).toHaveAttribute(
    'href',
    '/usage-logs'
  )
})

test('failed account request never falls back to simulated user spending', async () => {
  vi.spyOn(api, 'get').mockImplementation(async (url) => {
    if (url === '/api/data/self') {
      return { data: { success: false, message: 'Unavailable' } }
    }
    return { data: { success: true, data: {} } }
  })
  await mount(true)
  expect(await screen.findByRole('status')).toHaveTextContent(
    'Unable to load usage data.'
  )
  expect(screen.queryByText('100%')).not.toBeInTheDocument()
})

test('metrics and model details stay inside one bordered panel with a fixed-width table', async () => {
  const { readFileSync } = await import('node:fs')
  const style = document.createElement('style')
  style.textContent = readFileSync('src/features/home/gateway-home.css', 'utf8')
  document.head.append(style)
  mockRequests()
  try {
    await mount()
    const table = await screen.findByRole('table', {
      name: 'Usage and cost details',
    })
    const panel = table.closest('.home-usage-panel')
    if (!panel) throw new Error('Missing joined usage panel')
    expect(within(panel as HTMLElement).getByText('65')).toBeInTheDocument()
    expect(getComputedStyle(panel).borderRadius).toBe('11px')
    expect(getComputedStyle(table).tableLayout).toBe('fixed')
    const metric = panel.querySelector('.home-usage-grid strong')
    if (!metric) throw new Error('Missing usage metric')
    expect(getComputedStyle(metric).fontWeight).toBe('300')
  } finally {
    style.remove()
  }
})
