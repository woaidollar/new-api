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

test('switches views without resetting the vendor or pricing group', async () => {
  await mount()
  const user = userEvent.setup()
  const view = screen.getByRole('group', { name: 'View mode' })
  expect(
    within(view).getByRole('button', { name: 'Card view' })
  ).toHaveAttribute('aria-pressed', 'true')
  await user.click(screen.getByRole('button', { name: /priority/ }))
  await user.click(within(view).getByRole('button', { name: 'Table view' }))
  await user.click(within(view).getByRole('button', { name: 'Card view' }))
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  expect(
    screen.getByRole('article', { name: 'other-text-model' })
  ).toBeVisible()
  expect(screen.getByText('Priority description')).toBeVisible()
  await user.click(screen.getByRole('button', { name: /Vendor B/ }))
  expect(screen.getByRole('article', { name: 'image-model' })).toBeVisible()
  expect(
    within(view).getByRole('button', { name: 'Card view' })
  ).toHaveAttribute('aria-pressed', 'true')
  await user.click(within(view).getByRole('button', { name: 'Table view' }))
  expect(
    within(screen.getByRole('table')).getByText('image-model')
  ).toBeVisible()
  expect(screen.getByText('Image description')).toBeVisible()
})

test('card context selection updates only that model and keeps the table selection', async () => {
  await mount(true)
  const user = userEvent.setup()
  expect(
    screen.queryByRole('group', { name: 'Context length' })
  ).not.toBeInTheDocument()
  const card = within(screen.getByRole('article', { name: 'gpt-5.6-astra' }))
  expect(card.getByText(/\$0\.96/)).toBeVisible()
  const selector = card.getByRole('combobox', { name: /Context length/ })
  await user.click(selector)
  await user.click(await screen.findByRole('option', { name: /> 272,000/ }))
  expect(card.getByText(/\$1\.92/)).toBeVisible()
  expect(card.queryByText(/\$0\.96/)).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Table view' }))
  expect(
    within(screen.getByRole('table')).getByText('Official price $0.96')
  ).toBeVisible()
})

test('shows selected vendor groups with group prices and no price mode switch', async () => {
  await mount()
  const groupButtons = screen
    .getByLabelText('Groups')
    .querySelectorAll('button')
  expect(groupButtons).toHaveLength(3)
  expect(
    [...groupButtons].map((button) => button.textContent).join(' ')
  ).toContain('0.5×')
  expect(screen.getAllByText('text-model').length).toBeGreaterThan(0)
  expect(screen.queryAllByText('other-text-model')).toHaveLength(0)
  expect(
    screen.queryByRole('group', { name: 'Price display' })
  ).not.toBeInTheDocument()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Table view' }))
  expect(within(screen.getByRole('table')).getByText('Model ID')).toBeVisible()
  expect(
    within(screen.getByRole('table')).getAllByText(/Official price/).length
  ).toBeGreaterThan(0)
})

test('shows the context selector only for GPT context tiers and switches one-row prices', async () => {
  await mount(true)
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Table view' }))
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

test('the view control wraps as a unit with a dashed divider and only the table scrolls horizontally', async () => {
  await mount()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Table view' }))
  const style = document.createElement('style')
  style.textContent = readFileSync('src/styles/pricing-catalog.css', 'utf8')
  document.head.append(style)
  try {
    const view = screen.getByRole('group', { name: 'View mode' })
    const toolbar = view.closest('.plaza-group-description')
    const controls = view.closest('.plaza-view-controls')
    const description = screen
      .getByText('Default description')
      .closest('.plaza-group-description-copy')
    const scroller = screen.getByRole('table').closest('.plaza-table-scroll')
    if (!toolbar || !controls || !description || !scroller) {
      throw new Error('Missing pricing layout')
    }
    expect(getComputedStyle(toolbar).flexWrap).toBe('wrap')
    expect(getComputedStyle(toolbar).overflow).toBe('clip')
    expect(getComputedStyle(description).flexBasis).toBe('max-content')
    expect(getComputedStyle(controls).flexShrink).toBe('0')
    expect(getComputedStyle(scroller).overflowX).toBe('auto')
    expect(style.textContent).toMatch(
      /\.plaza-group-description-copy \+ \.plaza-view-controls::before\s*\{[^}]*border-top: 1px dashed/
    )
  } finally {
    style.remove()
  }
})
