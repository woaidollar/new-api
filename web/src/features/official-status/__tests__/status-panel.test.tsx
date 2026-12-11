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
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, expect, test, vi } from 'vitest'

import { api } from '@/lib/api'

import { OfficialStatusPanel } from '../status-panel'

const language = createInstance()
await language.init({
  lng: 'en',
  fallbackLng: 'en',
  resources: {
    en: {
      translation: {
        'Current status': 'Current status',
        'Degraded performance': 'Degraded performance',
        'Daily observations (UTC)': 'Daily observations (UTC)',
        'Last checked': 'Last checked',
        'Major outage': 'Major outage',
        'No active incidents': 'No active incidents',
        'Official feeds sampled every 15 minutes. Daily colors show the worst observed status (UTC), not uptime percentages. Gray means missing or failed observations.':
          'Official feeds sampled every 15 minutes. Daily colors show the worst observed status (UTC), not uptime percentages. Gray means missing or failed observations.',
        Operational: 'Operational',
        'View status page': 'View status page',
        'Official status': 'Official status',
        'Real-time operational status of Claude and OpenAI official services':
          'Real-time operational status of Claude and OpenAI official services',
        Providers: 'Providers',
        'Service status': 'Service status',
        'Recent incidents': 'Recent incidents',
        '90 days ago': '90 days ago',
        'History is recorded from the day monitoring begins. Earlier dates without local samples are shown in gray.':
          'History is recorded from the day monitoring begins. Earlier dates without local samples are shown in gray.',
        Updated: 'Updated',
        Today: 'Today',
        Refresh: 'Refresh',
        'All systems operational': 'All systems operational',
        '{{count}} samples': '{{count}} samples',
      },
    },
  },
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('official service status shows a 90-day history and provider controls', async () => {
  const checkedAt = new Date().toISOString()
  const today = checkedAt.slice(0, 10)
  vi.spyOn(api, 'get').mockResolvedValue({
    data: {
      success: true,
      data: [
        {
          id: 'claude',
          name: 'Claude',
          url: 'https://status.claude.com',
          status: 'operational',
          checked_at: checkedAt,
          updated_at: checkedAt,
          available: true,
          components: [
            {
              id: 'claude-api',
              name: 'Claude API (api.anthropic.com)',
              status: 'operational',
              group: false,
            },
          ],
          incidents: [
            {
              id: 'incident-1',
              name: 'Example maintenance event',
              status: 'investigating',
              updated_at: checkedAt,
            },
          ],
          history: [
            {
              date: today,
              states: { overall: 'operational', 'claude-api': 'operational' },
              samples: 1,
            },
          ],
        },
        {
          id: 'openai',
          name: 'OpenAI',
          url: 'https://status.openai.com',
          status: 'operational',
          checked_at: checkedAt,
          updated_at: checkedAt,
          available: true,
          components: [
            {
              id: 'api',
              name: 'OpenAI API',
              status: 'major_outage',
              group: false,
            },
          ],
          incidents: [],
          history: [
            {
              date: today,
              states: { overall: 'operational', api: 'major_outage' },
              samples: 1,
            },
          ],
        },
      ],
    },
  })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={language}>
        <OfficialStatusPanel />
      </I18nextProvider>
    </QueryClientProvider>
  )

  expect(
    await screen.findByText('Claude API (api.anthropic.com)')
  ).toBeVisible()
  expect(screen.getByRole('heading', { name: 'Official status' })).toBeVisible()
  expect(screen.getByRole('tab', { name: 'Claude' })).toHaveAttribute(
    'aria-selected',
    'true'
  )
  expect(screen.getByText('Example maintenance event')).toBeVisible()

  fireEvent.click(screen.getByRole('tab', { name: 'OpenAI' }))
  expect(await screen.findByText('OpenAI API')).toBeVisible()
  expect(screen.getByRole('tab', { name: 'OpenAI' })).toHaveAttribute(
    'aria-selected',
    'true'
  )
  const history = screen.getByRole('list', { name: 'Daily observations (UTC)' })
  expect(
    within(history).getAllByRole('listitem', { name: `${today}: Major outage` })
  ).toHaveLength(1)
  expect(
    within(history).getAllByRole('listitem', { name: /No observation/ })
  ).toHaveLength(89)
  expect(within(history).getAllByRole('listitem')).toHaveLength(90)
  expect(
    screen.getByRole('link', { name: /View status page/ })
  ).toHaveAttribute('href', 'https://status.openai.com')
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()

  queryClient.clear()
})

test('compact homepage status does not render the standalone status-page header', async () => {
  const checkedAt = new Date().toISOString()
  vi.spyOn(api, 'get').mockResolvedValue({
    data: {
      success: true,
      data: ['claude', 'openai'].map((id) => ({
        id,
        name: id === 'claude' ? 'Claude' : 'OpenAI',
        url: `https://status.${id}.com`,
        status: 'operational',
        checked_at: checkedAt,
        updated_at: checkedAt,
        available: true,
        components: [],
        incidents: [],
        history: [],
      })),
    },
  })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  const result = render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={language}>
        <OfficialStatusPanel compact />
      </I18nextProvider>
    </QueryClientProvider>
  )

  expect(await screen.findByText('Claude')).toBeVisible()
  expect(screen.getByText('OpenAI')).toBeVisible()
  expect(result.container.querySelector('.official-home-status')).not.toBeNull()
  expect(screen.queryByRole('heading', { name: 'Official status' })).toBeNull()
  expect(screen.queryByRole('tablist')).toBeNull()
  expect(
    screen.getAllByRole('list', { name: 'Daily observations (UTC)' })
  ).toHaveLength(2)

  queryClient.clear()
})
