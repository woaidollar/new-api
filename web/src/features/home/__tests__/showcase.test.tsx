import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { HomeShowcase } from '../components/home-showcase'
import { buildDemoUsage } from '../lib/showcase'

vi.mock('@/hooks/use-status', () => ({
  useStatus: () => ({ status: { docs_link: '/docs/' } }),
}))
vi.mock('@/hooks/use-system-config', () => ({
  useSystemConfig: () => ({ systemName: 'Quasar API' }),
}))
vi.mock('@/lib/lobe-icon', () => ({ getLobeIcon: () => null }))
vi.mock('@/context/theme-provider', () => ({
  useTheme: () => ({ resolvedTheme: 'light' }),
}))
vi.mock('@/context/theme-customization-provider', () => ({
  useThemeCustomization: () => ({ customization: {} }),
}))
vi.mock('@visactor/react-vchart', () => ({
  VChart: ({ spec }: { spec: { type: string } }) => (
    <div data-testid='chart'>{spec.type}</div>
  ),
}))
vi.mock('@/features/pricing/hooks/use-pricing-data', () => ({
  usePricingData: () => ({
    models: [
      {
        model_name: 'alpha',
        vendor_name: 'OpenAI',
        enable_groups: ['standard', 'image'],
      },
      {
        model_name: 'beta',
        vendor_name: 'OpenAI',
        enable_groups: ['discount'],
      },
      {
        model_name: 'gamma',
        vendor_name: 'OpenAI',
        enable_groups: ['standard'],
      },
    ],
    modelOrder: { recommended: ['gamma', 'beta'] },
    groupRatio: { standard: 1, discount: 0.5, image: 0.01 },
    priceRate: 1,
    benchmarkUsdExchangeRate: 1,
  }),
}))

it('keeps public model examples, group pricing and interactive demo controls in sync', async () => {
  const router = createRouter({
    routeTree: createRootRoute({ component: HomeShowcase }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  expect(await screen.findByText('Demo data')).toBeVisible()
  expect(
    screen.getByRole('link', { name: 'Integration guide' })
  ).toHaveAttribute('href', '/docs/')
  const prices = within(
    screen.getByRole('region', { name: 'Models and pricing' })
  )
  expect(prices.queryByText('discount')).toBeNull()
  expect(
    prices
      .getAllByRole('link', { name: /^(gamma|beta)$/ })
      .map((link) => link.textContent)
  ).toEqual(['gamma', 'beta'])
  expect(prices.getByText('1 more')).toBeVisible()
  expect(prices.getByRole('link', { name: 'beta' })).toHaveAttribute(
    'href',
    '/pricing/beta'
  )
  expect(prices.queryByText('alpha')).toBeNull()
  const links = screen.getAllByRole('link', { name: /^Learn more/ })
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '/docs/',
    '/pricing',
    '#home-models',
    '#home-analytics',
  ])
  const search = screen.getByRole('textbox', { name: 'Search models' })
  fireEvent.change(search, { target: { value: 'DeepSeek' } })
  expect(screen.queryByRole('button', { name: 'gpt-5.5' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'deepseek-v4-pro' }))
  expect(search).toHaveValue('deepseek-v4-pro')
  expect(document.querySelector('.sample-request')).toHaveTextContent(
    'deepseek-v4-pro'
  )
  expect(await screen.findByTestId('chart')).toHaveTextContent('bar')
  fireEvent.click(screen.getByRole('button', { name: 'Area Chart' }))
  expect(screen.getByTestId('chart')).toHaveTextContent('area')
  const requests = screen.getByRole('button', { name: /^Requests/ })
  const previous = requests.textContent
  fireEvent.click(screen.getByRole('button', { name: 'Last 7 days' }))
  expect(requests.textContent).not.toBe(previous)
  fireEvent.click(requests)
  expect(requests).toHaveAttribute('aria-pressed', 'true')
})

it.each([
  ['hour', 24],
  ['day', 7],
] as const)(
  'derives the %s ranking from the displayed demo series',
  (period, length) => {
    const { data, ranking, total } = buildDemoUsage(period, 500000)
    expect(new Set(data.map((row) => row.created_at)).size).toBe(length)
    expect(ranking.reduce((sum, [, cost]) => sum + cost, 0)).toEqual(total)
    for (const [model, cost] of ranking) {
      expect(
        data
          .filter((row) => row.model_name === model)
          .reduce((sum, row) => sum + (row.quota ?? 0), 0)
      ).toEqual(cost)
    }
  }
)
