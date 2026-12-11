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
import { act, cleanup, render, screen, within } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, expect, test, vi } from 'vitest'

import en from '@/i18n/locales/en.json'
import zh from '@/i18n/locales/zh.json'
import { api } from '@/lib/api'

import { ARENA_LEADERBOARD_URL, type ArenaSnapshot } from '../api'
import { ArenaRankingCard } from '../ranking-card'

const clients: QueryClient[] = []
afterEach(() => {
  cleanup()
  clients.forEach((client) => client.clear())
  clients.length = 0
  vi.restoreAllMocks()
})

const snapshot: ArenaSnapshot = {
  models: [
    {
      model_name: 'Gemini Example (High)',
      organization: 'google',
      rating: 1507.0327,
    },
    {
      model_name: 'GPT Example with a long name (High)',
      organization: 'openai',
      rating: 1504.0721,
    },
    {
      model_name: 'Meta Example 3',
      organization: 'meta',
      rating: 1502.8711,
    },
    {
      model_name: 'Claude Example 4',
      organization: 'anthropic',
      rating: 1502.1806,
    },
    { model_name: 'GPT Example 5', organization: 'openai', rating: 1502.0628 },
    { model_name: 'Hidden Model 6', organization: 'other', rating: 1501.9 },
  ],
  published_at: '2026-11-22',
  fetched_at: '2026-12-05T12:00:00Z',
  checked_at: '2026-12-05T12:00:00Z',
  stale: false,
}

async function mount() {
  const language = createInstance()
  await language.init({ lng: 'en', fallbackLng: 'en', resources: { en, zh } })
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  clients.push(client)
  render(
    <I18nextProvider i18n={language}>
      <QueryClientProvider client={client}>
        <ArenaRankingCard />
      </QueryClientProvider>
    </I18nextProvider>
  )
  return language
}

test('successful Arena response displays five scores, publication date and unavailable community ratings', async () => {
  const request = vi
    .spyOn(api, 'get')
    .mockResolvedValue({ data: { success: true, data: snapshot } })
  const language = await mount()
  await screen.findByText('Gemini Example (High)')
  expect(request).toHaveBeenCalledWith('/api/arena-ranking')
  expect(
    screen.getByRole('table', { name: 'Arena leaderboard · TOP 5' })
  ).toBeInTheDocument()
  expect(screen.getByText('Meta Example 3')).toBeInTheDocument()
  const table = screen.getByRole('table')
  expect(within(table).getAllByRole('row')).toHaveLength(6)
  expect(within(table).queryByText('Hidden Model 6')).not.toBeInTheDocument()
  expect(within(table).getByText('1,507')).toBeInTheDocument()
  expect(within(table).getByText('1,504.1')).toBeInTheDocument()
  expect(screen.getByText('2026/11/22')).toHaveAttribute(
    'datetime',
    '2026-11-22'
  )
  expect(
    within(table).getAllByLabelText('No community ratings yet')
  ).toHaveLength(10)
  expect(screen.queryByText('Tokens')).not.toBeInTheDocument()
  expect(
    screen.getByRole('link', { name: /View Arena leaderboard/ })
  ).toHaveAttribute('href', ARENA_LEADERBOARD_URL)
  await act(() => language.changeLanguage('zh'))
  expect(
    screen.getByRole('heading', { name: '模型口碑监测' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('columnheader', { name: '社区体感' })
  ).toBeInTheDocument()
})

test('refresh failure keeps cached scores with a visible stale-data notice', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({
    data: { success: true, data: { ...snapshot, stale: true } },
  })
  await mount()
  await screen.findByText('Gemini Example (High)')
  expect(screen.getByRole('status')).toHaveTextContent(
    'Update delayed. Showing the last successful snapshot.'
  )
})

test('initial network failure displays an unavailable message without invented scores', async () => {
  vi.spyOn(api, 'get').mockRejectedValue(new Error('offline'))
  await mount()
  expect(await screen.findByRole('status')).toHaveTextContent(
    'Unable to update Arena rankings.'
  )
  expect(screen.queryByText('1,507')).not.toBeInTheDocument()
})

test('empty upstream cache displays an empty state and no false publication date', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({
    data: {
      success: true,
      data: { ...snapshot, models: [], published_at: '', stale: true },
    },
  })
  await mount()
  expect(await screen.findByRole('status')).toHaveTextContent(
    'Arena rankings are not available yet.'
  )
  expect(screen.queryByText('2026/11/22')).not.toBeInTheDocument()
})

test('pending request displays loading feedback instead of an empty ranking', async () => {
  vi.spyOn(api, 'get').mockImplementation(() => new Promise(() => {}))
  await mount()
  expect(screen.getByText('Loading...')).toBeInTheDocument()
  expect(
    screen.queryByText('Arena rankings are not available yet.')
  ).not.toBeInTheDocument()
})

test('long model names wrap inside a fixed-width table without widening the homepage card', async () => {
  const { readFileSync } = await import('node:fs')
  const style = document.createElement('style')
  style.textContent = readFileSync('src/features/home/gateway-home.css', 'utf8')
  document.head.append(style)
  vi.spyOn(api, 'get').mockResolvedValue({
    data: { success: true, data: snapshot },
  })
  try {
    await mount()
    const model = await screen.findByText('GPT Example with a long name (High)')
    const table = screen.getByRole('table')
    expect(getComputedStyle(table).tableLayout).toBe('fixed')
    const cell = model.closest('td')
    if (!cell) throw new Error('Missing model cell')
    expect(getComputedStyle(cell).whiteSpace).toBe('normal')
    expect(getComputedStyle(cell).overflowWrap).toBe('anywhere')
  } finally {
    style.remove()
  }
})
