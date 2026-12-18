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
import { getCoreRowModel, useReactTable } from '@tanstack/react-table'
import {
  render,
  screen,
  waitFor,
  within,
  fireEvent,
  cleanup,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import i18next from 'i18next'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import zhTW from '@/i18n/locales/zh-TW.json'
import zh from '@/i18n/locales/zh.json'
import { api } from '@/lib/api'

import { CommonLogsFilterBar } from '../common-logs-filter-bar'
import { CompactDateTimeRangePicker } from '../compact-date-time-range-picker'
import { LogsFilterField, LogsFilterToolbar } from '../logs-filter-toolbar'
import { UsageLogsProvider } from '../usage-logs-provider'

const captureDescriptor = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  'setPointerCapture'
)
beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, 'setPointerCapture', {
    configurable: true,
    value: vi.fn(),
  })
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

function Fixture() {
  const table = useReactTable({
    data: [],
    columns: [],
    getCoreRowModel: getCoreRowModel(),
  })
  return (
    <UsageLogsProvider>
      <CommonLogsFilterBar table={table} />
    </UsageLogsProvider>
  )
}
async function renderMobileFilter() {
  const original = window.matchMedia
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    ...original(query),
    matches: query === '(max-width: 640px)',
  }))
  vi.spyOn(api, 'get').mockImplementation(async (url) => ({
    data: {
      success: true,
      data: url === '/api/user/self/groups' ? {} : { quota: 0, rpm: 0, tpm: 0 },
    },
  }))
  const root = createRootRoute()
  const auth = createRoute({ getParentRoute: () => root, id: '_authenticated' })
  const logs = createRoute({
    getParentRoute: () => auth,
    path: '/usage-logs/$section',
    component: Fixture,
    validateSearch: (search: Record<string, unknown>) => search,
  })
  const router = createRouter({
    routeTree: root.addChildren([auth.addChildren([logs])]),
    history: createMemoryHistory({
      initialEntries: [
        '/usage-logs/common?page=3&type=%5B%222%22%5D&group=default',
      ],
    }),
  })
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  await screen.findByRole('button', { name: 'Filter' })
  return router
}
afterEach(async () => {
  if (captureDescriptor) {
    Object.defineProperty(
      HTMLElement.prototype,
      'setPointerCapture',
      captureDescriptor
    )
  } else Reflect.deleteProperty(HTMLElement.prototype, 'setPointerCapture')
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
  await i18next.changeLanguage('en')
})

it('keeps mobile date edits pending until Search and preserves existing filters', async () => {
  const router = await renderMobileFilter()
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Filter' }))
  await user.click(screen.getByRole('button', { name: /^\d{4}-.* ~ / }))
  fireEvent.change(screen.getByLabelText('Start Time'), {
    target: { value: '2026-09-07T09:30' },
  })
  fireEvent.change(screen.getByLabelText('End Time'), {
    target: { value: '2026-09-08T17:45' },
  })
  await user.click(screen.getByRole('button', { name: 'Confirm' }))
  expect(router.state.location.search).not.toHaveProperty('startTime')
  await user.click(screen.getByRole('button', { name: 'Search' }))
  await waitFor(() =>
    expect(router.state.location.search).toMatchObject({
      page: 1,
      group: 'default',
      type: ['2'],
      startTime: new Date('2026-09-07T09:30').getTime(),
      endTime: new Date('2026-09-08T17:45').getTime(),
    })
  )
})

it('opens mobile filters inline and applies model filters only when Search is pressed', async () => {
  const router = await renderMobileFilter()
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Filter' }))
  const filters = document.querySelector<HTMLElement>(
    '#common-log-responsive-filters'
  )
  if (!filters) throw new Error('Inline filter panel was not rendered')
  await user.type(
    within(filters).getByPlaceholderText('Model Name'),
    'gemini-3.7-flash'
  )
  expect(router.state.location.search).not.toHaveProperty('model')
  await user.click(within(filters).getByRole('button', { name: 'Search' }))
  await waitFor(() =>
    expect(router.state.location.search).toMatchObject({
      page: 1,
      model: 'gemini-3.7-flash',
    })
  )
})

it('keeps mobile logs compact until the filter toggle is opened', async () => {
  await renderMobileFilter()
  const user = userEvent.setup()
  const filterToggle = screen.getByRole('button', { name: 'Filter' })
  expect(filterToggle).toHaveAttribute('aria-expanded', 'false')
  expect(screen.getByText(/00:00 起/)).toBeVisible()
  expect(
    screen.queryByRole('button', { name: 'Export' })
  ).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'View' })).not.toBeInTheDocument()

  await user.click(filterToggle)

  expect(filterToggle).toHaveAttribute('aria-expanded', 'true')
  expect(screen.queryByRole('button', { name: 'Options' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Export' })).toBeVisible()
  expect(screen.getByRole('button', { name: /^\d{4}-.* ~ / })).toBeVisible()
  expect(screen.queryByLabelText('Start Time')).toBeNull()
  expect(screen.queryByLabelText('End Time')).toBeNull()
  expect(screen.getByPlaceholderText('Model Name')).toBeVisible()
  expect(screen.getByPlaceholderText('Token Name')).toBeVisible()
  const typeFilter = screen.getByRole('combobox', { name: 'Type' })
  const typeAndSearchRow = typeFilter.closest('[data-slot="logs-filter-field"]')
    ?.parentElement?.parentElement
  expect(typeAndSearchRow).not.toBeNull()
  expect(
    within(typeAndSearchRow as HTMLElement).getByRole('button', {
      name: 'Search',
    })
  ).toBeVisible()
})

function LoadingFixture(props: { loading: boolean; onSearch: () => void }) {
  const table = useReactTable({
    data: [],
    columns: [],
    getCoreRowModel: getCoreRowModel(),
  })
  return (
    <LogsFilterToolbar
      table={table}
      compactMobile
      mobilePinnedFilters={<span>Date Range</span>}
      primaryFilters={null}
      hasActiveFilters={false}
      onReset={() => {}}
      onSearch={props.onSearch}
      searchLoading={props.loading}
    />
  )
}

it('keeps Search visible while loading and prevents repeated searches', async () => {
  const original = window.matchMedia
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    ...original(query),
    matches: query === '(max-width: 640px)',
  }))
  const onSearch = vi.fn()
  const user = userEvent.setup()
  const view = render(<LoadingFixture loading onSearch={onSearch} />)
  const search = screen.getByRole('button', { name: 'Search' })
  expect(search).toBeVisible()
  expect(search).toBeDisabled()
  expect(search).toHaveAttribute('aria-busy', 'true')
  await user.click(search)
  expect(onSearch).not.toHaveBeenCalled()
  view.rerender(<LoadingFixture loading={false} onSearch={onSearch} />)
  expect(search).toBeEnabled()
  await user.click(search)
  expect(onSearch).toHaveBeenCalledTimes(1)
})

it('places the end action between Search and View on desktop', () => {
  function DesktopFixture() {
    const table = useReactTable({
      data: [],
      columns: [],
      getCoreRowModel: getCoreRowModel(),
    })
    return (
      <LogsFilterToolbar
        table={table}
        primaryFilters={null}
        actionEnd={<button type='button'>Export</button>}
        hasActiveFilters={false}
        onReset={() => {}}
        onSearch={() => {}}
      />
    )
  }
  render(<DesktopFixture />)
  const names = screen
    .getAllByRole('button')
    .map((button) => button.textContent)
  expect(names.slice(-4)).toEqual(['Reset', 'Search', 'Export', 'View'])
})

it('keeps expanded compact filters stacked at their natural height', async () => {
  const original = window.matchMedia
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    ...original(query),
    matches: false,
  }))
  function CompactDesktopFixture() {
    const table = useReactTable({
      data: [],
      columns: [],
      getCoreRowModel: getCoreRowModel(),
    })
    return (
      <LogsFilterToolbar
        table={table}
        primaryFilters={
          <>
            <LogsFilterField className='!min-w-[20rem] !flex-[1_1_27rem]'>
              <input aria-label='Start Time' />
            </LogsFilterField>
            <LogsFilterField>
              <input aria-label='Model Name' />
            </LogsFilterField>
          </>
        }
        advancedFilters={
          <LogsFilterField>
            <input aria-label='Username' />
          </LogsFilterField>
        }
        hasActiveFilters={false}
        onReset={() => {}}
        onSearch={() => {}}
        singleRow
        collapsibleLayout
        compactSummary='Today 00:00'
      />
    )
  }

  render(<CompactDesktopFixture />)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Filter' }))

  const panel = document.querySelector<HTMLElement>(
    '#common-log-responsive-filters'
  )
  if (!panel) throw new Error('Compact filter panel was not rendered')
  expect(panel).toHaveClass('flex-col')
  expect(panel).toHaveClass('[&>[data-slot=logs-filter-field]]:!flex-none')
  for (const label of ['Start Time', 'Model Name', 'Username']) {
    expect(within(panel).getByLabelText(label)).toBeVisible()
  }
})

it('keeps common log filters inline without obsolete request ID controls', async () => {
  await renderMobileFilter()
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Filter' }))
  const filters = document.querySelector<HTMLElement>(
    '#common-log-responsive-filters'
  )
  if (!filters) throw new Error('Inline filter panel was not rendered')
  expect(within(filters).getByPlaceholderText('Token Name')).toBeVisible()
  expect(
    within(filters).queryByPlaceholderText('Request ID')
  ).not.toBeInTheDocument()
  expect(
    within(filters).queryByPlaceholderText('Upstream Request ID')
  ).not.toBeInTheDocument()
})

it.each([
  { language: 'zh', resources: zh.translation },
  { language: 'zh-TW', resources: zhTW.translation },
])(
  'labels the calendar-month preset as 本月 in $language and selects the complete month',
  async ({ language, resources }) => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 8, 8, 12))
    i18next.addResourceBundle(language, 'translation', resources, true, true)
    await i18next.changeLanguage(language)
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <CompactDateTimeRangePicker
        start={new Date(2026, 7, 10)}
        end={new Date(2026, 8, 8)}
        onChange={onChange}
      />
    )
    await user.click(screen.getByRole('button', { name: /^2026/ }))
    const preset = screen.getByRole('button', { name: '本月' })
    expect(preset).toBeVisible()
    await user.click(preset)
    expect(onChange).toHaveBeenCalledWith({
      start: new Date(2026, 8, 1),
      end: new Date(2026, 8, 30, 23, 59, 59, 999),
    })
  }
)

it('keeps the seconds of the current range when it is confirmed again', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  render(
    <CompactDateTimeRangePicker
      start={new Date(2026, 8, 7, 9, 30, 15)}
      end={new Date(2026, 8, 8, 17, 45, 59)}
      onChange={onChange}
    />
  )
  await user.click(screen.getByRole('button', { name: /^2026/ }))
  await user.click(screen.getByRole('button', { name: 'Confirm' }))
  expect(onChange).toHaveBeenCalledWith({
    start: new Date(2026, 8, 7, 9, 30, 15),
    end: new Date(2026, 8, 8, 17, 45, 59),
  })
})

it('shows the seconds of the selected range on the trigger', () => {
  render(
    <CompactDateTimeRangePicker
      start={new Date(2026, 8, 7, 9, 30, 15)}
      end={new Date(2026, 8, 8, 17, 45, 59)}
      onChange={() => undefined}
    />
  )
  expect(
    screen.getByRole('button', {
      name: '2026-09-07 09:30:15 ~ 2026-09-08 17:45:59',
    })
  ).toBeVisible()
})

it('prevents a reversed date range from replacing the current logs', async () => {
  const router = await renderMobileFilter()
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Filter' }))
  await user.click(screen.getByRole('button', { name: /^\d{4}-.* ~ / }))
  fireEvent.change(screen.getByLabelText('Start Time'), {
    target: { value: '2026-09-08T12:30' },
  })
  fireEvent.change(screen.getByLabelText('End Time'), {
    target: { value: '2026-09-08T10:00' },
  })
  await user.click(screen.getByRole('button', { name: 'Confirm' }))
  expect(screen.getByRole('alert')).toHaveTextContent(
    'End time must be after start time'
  )
  expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled()
  expect(router.state.location.search).not.toHaveProperty('startTime')
  await user.click(screen.getByRole('button', { name: /^\d{4}-.* ~ / }))
  fireEvent.change(screen.getByLabelText('End Time'), {
    target: { value: '2026-09-08T15:00' },
  })
  await user.click(screen.getByRole('button', { name: 'Confirm' }))
  expect(screen.getByRole('button', { name: 'Search' })).toBeEnabled()
})
