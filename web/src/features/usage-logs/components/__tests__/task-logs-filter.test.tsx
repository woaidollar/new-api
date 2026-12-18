/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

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
  useLocation,
} from '@tanstack/react-router'
import { getCoreRowModel, useReactTable } from '@tanstack/react-table'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import { useAuthStore } from '@/stores/auth-store'

import { TaskLogsFilterBar } from '../task-logs-filter-bar'
import { UsageLogsProvider } from '../usage-logs-provider'

function FilterFixture(props: { logCategory: 'drawing' | 'task' }) {
  const table = useReactTable({
    data: [],
    columns: [],
    getCoreRowModel: getCoreRowModel(),
  })
  const location = useLocation()

  return (
    <UsageLogsProvider>
      <>
        <TaskLogsFilterBar
          table={table}
          logCategory={props.logCategory}
          hasData={false}
        />
        <output data-testid='search-params'>
          {JSON.stringify(location.search)}
        </output>
      </>
    </UsageLogsProvider>
  )
}

afterEach(() => {
  cleanup()
  useAuthStore.getState().auth.setUser(null)
})

it('automatically applies task filters without a Search button', async () => {
  useAuthStore.getState().auth.setUser({ id: 1, username: 'admin', role: 10 })

  const root = createRootRoute()
  const auth = createRoute({ getParentRoute: () => root, id: '_authenticated' })
  const logs = createRoute({
    getParentRoute: () => auth,
    path: '/usage-logs/$section',
    component: () => <FilterFixture logCategory='task' />,
    validateSearch: (search: Record<string, unknown>) => search,
  })
  const router = createRouter({
    routeTree: root.addChildren([auth.addChildren([logs])]),
    history: createMemoryHistory({ initialEntries: ['/usage-logs/task'] }),
  })
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )

  const taskId = await screen.findByPlaceholderText('Filter by task ID')
  const toolbar = document.querySelector('.logs-single-row-toolbar')
  if (!toolbar) throw new Error('Task log toolbar was not rendered')
  const channelId = screen.getByPlaceholderText('Channel ID')

  expect(
    screen.queryByRole('button', { name: 'Search' })
  ).not.toBeInTheDocument()
  expect(toolbar).toHaveClass('task-like-log-filter-toolbar')

  fireEvent.change(taskId, { target: { value: 'task-42' } })
  fireEvent.change(channelId, { target: { value: '123' } })
  await waitFor(() => {
    const searchParams = screen.getByTestId('search-params')
    expect(searchParams).toHaveTextContent('"filter":"task-42"')
    expect(searchParams).toHaveTextContent('"channel":"123"')
  })

  fireEvent.click(screen.getByRole('button', { name: /^\d{4}-\d{2}-\d{2}/ }))
  fireEvent.click(await screen.findByRole('button', { name: '7 Days' }))
  await waitFor(() => {
    expect(screen.getByTestId('search-params')).toHaveTextContent(
      '"startTime":'
    )
  })
})

it('removes drawing Search and automatically applies filter changes', async () => {
  useAuthStore.getState().auth.setUser({ id: 1, username: 'admin', role: 10 })

  const root = createRootRoute()
  const auth = createRoute({ getParentRoute: () => root, id: '_authenticated' })
  const logs = createRoute({
    getParentRoute: () => auth,
    path: '/usage-logs/$section',
    component: () => <FilterFixture logCategory='drawing' />,
    validateSearch: (search: Record<string, unknown>) => search,
  })
  const router = createRouter({
    routeTree: root.addChildren([auth.addChildren([logs])]),
    history: createMemoryHistory({ initialEntries: ['/usage-logs/drawing'] }),
  })
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )

  const filterInput = await screen.findByPlaceholderText(
    'Filter by MjProxy task ID'
  )
  expect(
    screen.queryByRole('button', { name: 'Search' })
  ).not.toBeInTheDocument()
  expect(
    document.querySelector('.task-like-log-filter-toolbar')
  ).toBeInTheDocument()

  fireEvent.change(filterInput, { target: { value: 'drawing-job-42' } })
  await waitFor(() => {
    expect(screen.getByTestId('search-params')).toHaveTextContent(
      '"filter":"drawing-job-42"'
    )
  })
})
