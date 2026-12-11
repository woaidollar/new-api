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
  createRoute,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { api } from '@/lib/api'

import { Pricing } from '../index'

vi.mock('@visactor/react-vchart', () => ({ VChart: () => null }))

const clients: QueryClient[] = []

afterEach(() => {
  cleanup()
  clients.forEach((client) => client.clear())
  clients.length = 0
  vi.restoreAllMocks()
})

async function mount(includeGptContextModel = false) {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.spyOn(api, 'get').mockResolvedValue({ data: { success: true, data: '' } })

  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  clients.push(client)
  client.setQueryData(['status'], { price: 1, usd_exchange_rate: 7 })
  const base = {
    quota_type: 0,
    model_ratio: 2,
    completion_ratio: 3,
    tags: 'Tools',
  }
  client.setQueryData(['pricing'], {
    success: true,
    data: [
      {
        ...base,
        id: 1,
        model_name: 'text-model',
        vendor_id: 1,
        enable_groups: ['default', 'image-generation'],
      },
      {
        ...base,
        id: 2,
        model_name: 'image-model',
        vendor_id: 2,
        enable_groups: ['图片模型'],
      },
      {
        ...base,
        id: 3,
        model_name: 'other-text-model',
        vendor_id: 1,
        enable_groups: ['priority'],
      },
      ...(includeGptContextModel
        ? [
            {
              ...base,
              id: 4,
              model_name: 'gpt-5.6-astra',
              vendor_id: 1,
              enable_groups: ['default'],
              billing_mode: 'tiered_expr',
              billing_expr:
                'len <= 272000 ? tier("0_272k", p * 0.96 + c * 4.8) : tier("272k_plus", p * 1.92 + c * 7.2)',
            },
          ]
        : []),
    ],
    vendors: [
      { id: 1, name: 'Vendor A' },
      { id: 2, name: 'Vendor B' },
    ],
    group_ratio: {
      default: 1,
      priority: 0.5,
      图片模型: 0.4,
      'image-generation': 0.4,
    },
    usable_group: {
      default: 'Default description',
      priority: 'Priority description',
      图片模型: 'Image description',
      'image-generation': 'Image group description',
    },
  })

  const root = createRootRoute()
  const route = createRoute({
    getParentRoute: () => root,
    path: '/pricing/',
    component: Pricing,
  })
  const router = createRouter({
    routeTree: root.addChildren([route]),
    history: createMemoryHistory({ initialEntries: ['/pricing/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  await screen.findAllByText('text-model')
}

test('starts on text models and filters the model list by the selected category', async () => {
  await mount()
  expect(screen.getByRole('tab', { name: 'General model' })).toHaveAttribute(
    'aria-selected',
    'true'
  )
  expect(screen.getAllByText('text-model').length).toBeGreaterThan(0)
  expect(screen.queryAllByText('image-model')).toHaveLength(0)
  const textGroups = screen.getByLabelText('Groups').querySelectorAll('button')
  expect(textGroups).toHaveLength(2)
  expect(
    [...textGroups].map((button) => button.textContent).join(' ')
  ).toContain('priority')

  await userEvent
    .setup()
    .click(screen.getByRole('tab', { name: 'Image model' }))
  expect(screen.getAllByText('text-model').length).toBeGreaterThan(0)
  expect(screen.queryAllByText('other-text-model')).toHaveLength(0)
  const imageGroups = screen.getByLabelText('Groups').querySelectorAll('button')
  expect(imageGroups).toHaveLength(1)
  expect(imageGroups[0]).toHaveTextContent('image-generation')
})

test('shows only selected vendor groups and switches to the channel benchmark view', async () => {
  await mount()
  const user = userEvent.setup()
  const groupButtons = screen
    .getByLabelText('Groups')
    .querySelectorAll('button')
  expect(groupButtons).toHaveLength(2)
  expect(
    [...groupButtons].map((button) => button.textContent).join(' ')
  ).toContain('0.5×')
  expect(screen.getAllByText('text-model').length).toBeGreaterThan(0)
  expect(screen.queryAllByText('other-text-model')).toHaveLength(0)

  await user.click(screen.getByRole('button', { name: 'Official reference' }))
  expect(
    screen.getByRole('button', { name: 'Official reference' })
  ).toHaveAttribute('aria-pressed', 'true')
  expect(
    screen.getByText(
      'Benchmark values are derived from the site base price, not live quotes from model providers.'
    )
  ).toBeVisible()
  expect(within(screen.getByRole('table')).getByText('Model ID')).toBeVisible()
})

test('shows the context selector only for GPT context tiers and switches one-row prices', async () => {
  await mount(true)
  const user = userEvent.setup()
  const selector = screen.getByRole('group', { name: 'Context length' })
  const table = screen.getByRole('table')

  expect(screen.getByRole('button', { name: '≤ 272K' })).toHaveAttribute(
    'aria-pressed',
    'true'
  )
  expect(within(table).getAllByRole('row')).toHaveLength(3)
  expect(within(table).getByText('Official price $0.96')).toBeVisible()
  expect(selector).toBeVisible()

  await user.click(screen.getByRole('button', { name: '> 272K' }))

  expect(screen.getByRole('button', { name: '> 272K' })).toHaveAttribute(
    'aria-pressed',
    'true'
  )
  expect(within(table).getAllByRole('row')).toHaveLength(3)
  expect(within(table).getByText('Official price $1.92')).toBeVisible()
})
