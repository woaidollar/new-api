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
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createJSONStorage } from 'zustand/middleware'

import { api } from '@/lib/api'
import {
  DEFAULT_CURRENCY_CONFIG,
  useSystemConfigStore,
} from '@/stores/system-config-store'

import { CachedPriceCell } from '../components/cached-price-cell'
import { ModelCard } from '../components/model-card'
import { ModelCardGrid } from '../components/model-card-grid'
import { ModelDetailsContent } from '../components/model-details'
import { ModelPerfBadge } from '../components/model-perf-badge'
import { extractAllTags } from '../lib/filters'
import type { PricingModel } from '../types'

// The chart renderer requires a browser canvas; descriptions do not use it.
vi.mock('@visactor/react-vchart', () => ({ VChart: () => null }))

function pricingModel(overrides: Partial<PricingModel> = {}): PricingModel {
  return {
    id: 1,
    model_name: 'example-model',
    quota_type: 0,
    model_ratio: 1,
    completion_ratio: 3,
    enable_groups: ['default', 'premium'],
    group_ratio: { default: 1, premium: 3 },
    ...overrides,
  }
}

let queryClient: QueryClient
const originalStorage = useSystemConfigStore.persist.getOptions().storage
beforeEach(() => {
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
    clear: () => storage.clear(),
    key: (index: number) => [...storage.keys()][index] ?? null,
    get length() {
      return storage.size
    },
  })
  useSystemConfigStore.persist.setOptions({
    storage: createJSONStorage(() => localStorage),
  })
  useSystemConfigStore.getState().setConfig({
    currency: { ...DEFAULT_CURRENCY_CONFIG, quotaDisplayType: 'USD' },
  })
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })
})
afterEach(() => {
  queryClient.clear()
  useSystemConfigStore
    .getState()
    .setConfig({ currency: { ...DEFAULT_CURRENCY_CONFIG } })
  vi.useRealTimers()
  vi.unstubAllGlobals()
  useSystemConfigStore.persist.setOptions({ storage: originalStorage })
})

describe('model cards', () => {
  it('compares both cache durations and the base price once and expands endpoints', async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <ModelDetailsContent
          model={pricingModel({
            model_name: 'claude-sonnet-5',
            billing_mode: 'tiered_expr',
            billing_expr:
              'tier("standard", p * 2 + cr * 0.2 + cc * 2.5 + cc1h * 4 + c * 10)',
            supported_endpoint_types: ['openai', 'anthropic'],
          })}
          groupRatio={{ default: 1.65, premium: 0 }}
          usableGroup={{
            default: { desc: '', ratio: 1.65 },
            premium: { desc: '', ratio: 0 },
          }}
          endpointMap={{}}
          autoGroups={[]}
          priceRate={1}
          usdExchangeRate={1}
          tokenUnit='M'
        />
      </QueryClientProvider>
    )
    const table = within(screen.getByRole('table'))
    expect(
      table.getAllByRole('columnheader').map((cell) => cell.textContent)
    ).toEqual([
      'Group',
      'Ratio',
      'Input',
      'Output',
      'Cache Read',
      'Cache Write (5m)',
      'Cache Write (1h)',
    ])
    const rows = table.getAllByRole('row')
    expect(rows).toHaveLength(4)
    expect(
      within(rows[1])
        .getAllByRole('cell')
        .map((cell) => cell.textContent)
    ).toEqual(['default', '1.65×', '$3.3', '$16.5', '$0.33', '$4.125', '$6.6'])
    expect(within(rows[2]).getByText('0×')).toBeVisible()
    expect(within(rows[2]).getAllByText('$0')).toHaveLength(5)
    expect(within(rows[3]).getByText('Official pricing')).toBeVisible()
    expect(within(rows[3]).getByText('$2.5')).toBeVisible()
    expect(screen.getByText('standard')).toBeVisible()
    expect(screen.queryByText('Supported endpoints (2)')).not.toBeInTheDocument()
  })

  it('keeps model detail tabs full-width and switches the active section', async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <ModelDetailsContent
          model={pricingModel()}
          groupRatio={{ default: 1, premium: 3 }}
          usableGroup={{}}
          endpointMap={{}}
          autoGroups={[]}
          priceRate={1}
          usdExchangeRate={1}
          tokenUnit='M'
        />
      </QueryClientProvider>
    )

    const tabs = screen.getByRole('tablist')
    expect(tabs).toHaveClass('model-details-tabs-list', 'w-full')
    const pricingTab = within(tabs).getByRole('tab', {
      name: 'Pricing and description',
    })
    const performanceTab = within(tabs).getByRole('tab', {
      name: 'Performance',
    })
    expect(pricingTab).toHaveAttribute('aria-selected', 'true')
    await userEvent.setup().click(performanceTab)
    expect(performanceTab).toHaveAttribute('aria-selected', 'true')
  })

  it('updates an open detail view and uses the vendor translation when the model has no introduction', async () => {
    const language = createInstance()
    await language.init({
      lng: 'en',
      fallbackLng: 'en',
      resources: { en: { translation: {} } },
    })
    const model = pricingModel({
      vendor_description: JSON.stringify({
        en: 'Vendor introduction',
        zhTW: '供應商介紹',
      }),
    })
    render(
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={language}>
          <ModelDetailsContent
            model={model}
            groupRatio={{ default: 1 }}
            usableGroup={{}}
            endpointMap={{}}
            autoGroups={[]}
            priceRate={1}
            usdExchangeRate={1}
            tokenUnit='M'
          />
        </I18nextProvider>
      </QueryClientProvider>
    )
    expect(screen.getByText('Vendor introduction')).toBeVisible()
    await act(async () => {
      await language.changeLanguage('zhTW')
    })
    expect(screen.getByText('供應商介紹')).toBeVisible()
    expect(screen.queryByText('Vendor introduction')).not.toBeInTheDocument()
  })

  it('updates the visible description when language changes without replacing model data', async () => {
    const language = createInstance()
    await language.init({
      lng: 'en',
      fallbackLng: 'en',
      resources: { en: { translation: {} } },
    })
    const model = pricingModel({
      description: JSON.stringify({
        en: 'English model introduction',
        zhCN: '中文模型介绍',
        ja: '日本語のモデル紹介',
      }),
    })
    render(
      <I18nextProvider i18n={language}>
        <ModelCard model={model} onClick={vi.fn()} />
      </I18nextProvider>
    )
    expect(screen.getByText('English model introduction')).toBeVisible()
    await act(async () => {
      await language.changeLanguage('zhCN')
    })
    expect(screen.getByText('中文模型介绍')).toBeVisible()
    expect(
      screen.queryByText('English model introduction')
    ).not.toBeInTheDocument()
    await act(async () => {
      await language.changeLanguage('ja')
    })
    expect(screen.getByText('日本語のモデル紹介')).toBeVisible()
    await act(async () => {
      await language.changeLanguage('fr')
    })
    expect(screen.getByText('English model introduction')).toBeVisible()
  })

  it('shows separate generic and image cache prices including a free image cache', () => {
    render(
      <CachedPriceCell
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr:
            'tier("standard", p * 5 + cr * 1.25 + img * 8 + img_cr * 0 + c * 30)',
        })}
        options={{ tokenUnit: 'M' }}
      />
    )
    expect(screen.getByText('Cache Read').parentElement).toHaveTextContent(
      '$1.25'
    )
    expect(screen.getByText('Image Cache').parentElement).toHaveTextContent(
      '$0'
    )
  })
  it('shows fixed prices per request in both token display units', () => {
    const model = pricingModel({
      billing_mode: 'tiered_expr',
      billing_expr: 'tier("request", fixed(0.01))',
    })
    const { rerender } = render(
      <ModelCard model={model} onClick={vi.fn()} tokenUnit='K' />
    )
    expect(screen.getByText('$0.01')).toBeVisible()
    expect(screen.getByText('/ request')).toBeVisible()
    rerender(<ModelCard model={model} onClick={vi.fn()} tokenUnit='M' />)
    expect(screen.getByText('$0.01')).toBeVisible()
    expect(screen.queryByText('/ 1M')).not.toBeInTheDocument()
  })
  it('updates the current time tier at a minute boundary and after returning to the page', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-07T08:59:59+08:00'))
    const model = pricingModel({
      billing_mode: 'tiered_expr',
      billing_expr:
        'hour("Asia/Shanghai") >= 9 && hour("Asia/Shanghai") < 12 ? tier("peak", p * 3 + c * 9) : tier("off_peak", p * 1.5 + c * 4.5)',
    })
    render(<ModelCard model={model} onClick={vi.fn()} tokenUnit='M' />)
    expect(screen.getByText('Current period price')).toBeVisible()
    expect(screen.getByText('$1.5')).toBeVisible()
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByText('$3')).toBeVisible()
    act(() => {
      vi.setSystemTime(new Date('2026-09-07T12:00:00+08:00'))
      fireEvent(document, new Event('visibilitychange'))
    })
    expect(screen.getByText('$1.5')).toBeVisible()
  })

  it('copies the complete long model name without opening details', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const name = 'provider/model-with-a-long-name-and-a-version-suffix-20260906'
    render(
      <ModelCard model={pricingModel({ model_name: name })} onClick={onClick} />
    )
    expect(screen.getByRole('heading', { name })).toHaveAttribute('title', name)
    await user.click(screen.getByRole('button', { name: 'Copy model name' }))
    expect(await navigator.clipboard.readText()).toBe(name)
    expect(onClick).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Details' }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(onClick).toHaveBeenCalledWith(name)
  })

  it('shows missing values without placeholder bars when metrics are unavailable', () => {
    render(<ModelPerfBadge perf={undefined} />)
    const metrics = screen.getByLabelText(
      'Performance metrics for the last 24 hours'
    )
    expect(within(metrics).getAllByText('—')).toHaveLength(2)
    expect(within(metrics).getByText('—s')).toBeVisible()
    expect(within(metrics).getByText('—t/s')).toBeVisible()
    expect(within(metrics).queryByText(/100/)).not.toBeInTheDocument()
    const statusStrip = within(metrics).getByRole('img', {
      name: 'No performance data available',
    })
    expect(statusStrip).toHaveTextContent('—')
    expect(statusStrip.querySelectorAll('[aria-hidden]')).toHaveLength(0)
  })

  it('uses fixed spacing between available status samples', () => {
    render(
      <ModelPerfBadge
        perf={{
          avg_latency_ms: 1200,
          avg_tps: 42,
          success_rate: 50,
          recent_success_series: [
            { ts: 3600, success_rate: 100 },
            { ts: 18000, success_rate: 0 },
          ],
        }}
      />
    )
    const statusStrip = screen.getByRole('img', {
      name: 'Success rate',
    })
    expect(statusStrip).toHaveClass('gap-px')
    expect(statusStrip).not.toHaveClass('justify-between')
  })

  it('shows catalog cards without requesting performance metrics', () => {
    const request = vi.spyOn(api, 'get')
    render(
      <QueryClientProvider client={queryClient}>
        <ModelCardGrid
          appearance='marketplace'
          models={[pricingModel()]}
          onModelClick={vi.fn()}
        />
      </QueryClientProvider>
    )
    expect(screen.getByRole('heading', { name: 'example-model' })).toBeVisible()
    expect(request).not.toHaveBeenCalled()
  })

  it('translates marketplace capability tags and keeps context-size tags literal', async () => {
    const language = createInstance()
    await language.init({
      lng: 'zhCN',
      resources: {
        zhCN: { translation: { '1M': '1个月', Reasoning: '推理' } },
      },
    })
    render(
      <I18nextProvider i18n={language}>
        <ModelCard
          appearance='marketplace'
          model={pricingModel({ tags: 'reasoning,1M' })}
          onClick={vi.fn()}
        />
      </I18nextProvider>
    )
    expect(screen.getByText('1M')).toBeVisible()
    expect(screen.getByText('推理')).toBeVisible()
    expect(screen.queryByText('1个月')).not.toBeInTheDocument()
  })

  it('translates Chinese video and image tags in simplified, traditional, and English', async () => {
    const language = createInstance()
    await language.init({
      lng: 'zhCN',
      resources: {
        zhCN: { translation: { Video: '视频', Image: '图片' } },
        zhTW: { translation: { Video: '影片', Image: '圖片' } },
        en: { translation: { Video: 'Video', Image: 'Image' } },
      },
    })
    render(
      <I18nextProvider i18n={language}>
        <ModelCard
          appearance='marketplace'
          model={pricingModel({ tags: '视频,图片' })}
          onClick={vi.fn()}
        />
      </I18nextProvider>
    )

    expect(screen.getByText('视频')).toBeVisible()
    expect(screen.getByText('图片')).toBeVisible()
    await act(() => language.changeLanguage('zhTW'))
    expect(screen.getByText('影片')).toBeVisible()
    expect(screen.getByText('圖片')).toBeVisible()
    await act(() => language.changeLanguage('en'))
    expect(screen.getByText('Video')).toBeVisible()
    expect(screen.getByText('Image')).toBeVisible()
  })

  it('uses English model tag labels when the interface language is unsupported', async () => {
    const language = createInstance()
    await language.init({
      lng: 'fr',
      fallbackLng: 'en',
      resources: {
        en: { translation: { Audio: 'Audio', Reasoning: 'Reasoning' } },
        fr: { translation: { Reasoning: 'Raisonnement' } },
      },
    })
    render(
      <I18nextProvider i18n={language}>
        <ModelCard
          appearance='marketplace'
          model={pricingModel({ tags: 'reasoning,音频' })}
          onClick={vi.fn()}
        />
      </I18nextProvider>
    )
    expect(screen.getByText('Reasoning')).toBeVisible()
    expect(screen.getByText('Audio')).toBeVisible()
    expect(screen.queryByText('Raisonnement')).not.toBeInTheDocument()
  })

  it('hides deprecated tags from marketplace cards and available tag filters', async () => {
    const language = createInstance()
    await language.init({
      lng: 'en',
      resources: { en: { translation: { Deprecated: 'Deprecated' } } },
    })
    const model = pricingModel({ tags: 'reasoning,Deprecated,1M' })
    render(
      <I18nextProvider i18n={language}>
        <ModelCard appearance='marketplace' model={model} onClick={vi.fn()} />
      </I18nextProvider>
    )

    expect(screen.getByText('Reasoning')).toBeVisible()
    expect(screen.getByText('1M')).toBeVisible()
    expect(screen.queryByText('Deprecated')).not.toBeInTheDocument()
    expect(extractAllTags([model])).toEqual(['1m', 'reasoning'])
  })

  it('uses the first supported selected group for marketplace prices and opens model details', async () => {
    const openDetails = vi.fn()
    render(
      <QueryClientProvider client={queryClient}>
        <ModelCardGrid
          appearance='marketplace'
          models={[pricingModel({ cache_ratio: 0 })]}
          selectedGroups={['unavailable', 'premium']}
          showRechargePrice
          priceRate={3}
          usdExchangeRate={6}
          tokenUnit='M'
          onModelClick={openDetails}
        />
      </QueryClientProvider>
    )
    expect(screen.getByText('Input').parentElement).toHaveTextContent(
      /\$3\s*\/\s*1M/
    )
    expect(screen.getByText('Output').parentElement).toHaveTextContent(
      /\$9\s*\/\s*1M/
    )
    expect(screen.getByText('Cached').parentElement).toHaveTextContent(
      /\$0\s*\/\s*1M/
    )
    await userEvent.click(screen.getByRole('button', { name: 'Details' }))
    expect(openDetails).toHaveBeenCalledWith('example-model')
  })

  it('replaces the marketplace dynamic billing label with the current period label for time-based prices', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-07T08:59:59+08:00'))
    render(
      <ModelCard
        appearance='marketplace'
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr:
            'hour("Asia/Shanghai") >= 9 && hour("Asia/Shanghai") < 12 ? tier("peak", p * 3 + c * 9) : tier("off_peak", p * 1.5 + c * 4.5)',
        })}
        onClick={vi.fn()}
      />
    )
    expect(screen.getAllByText('Current period price')).toHaveLength(1)
    expect(screen.queryByText('Dynamic Pricing')).not.toBeInTheDocument()
  })

  it('keeps group, endpoint and tag overflow counts with their own metadata', () => {
    const groups = ['default-with-a-long-group-name', 'premium', 'internal']
    const endpoints = ['openai-response', 'openai', 'claude', 'gemini', 'jina']
    const tags = [
      'video-generation',
      'high-resolution',
      'fast',
      'batch',
      'hd',
      'pro',
    ]
    render(
      <ModelCard
        model={pricingModel({
          enable_groups: groups,
          supported_endpoint_types: endpoints,
          tags: tags.join(','),
        })}
        onClick={vi.fn()}
      />
    )

    expect(screen.getByText(groups[0])).toHaveAttribute('title', groups.join(', '))
    expect(screen.getByText(endpoints.slice(0, 2).join(', '))).toHaveAttribute('title', endpoints.join(', '))
    const tagField = screen.getByRole('group', { name: 'Tags' })
    expect(within(tagField).getByText(tags.slice(0, 2).join(', '))).toBeVisible()
    expect(within(tagField).getByText('+4')).toHaveAttribute(
      'title',
      tags.slice(2).join(', ')
    )
    expect(
      within(screen.getByRole('group', { name: 'Pricing' })).getByText(
        'Token-based'
      )
    ).toBeVisible()
  })

  it('omits metadata fields when the model has no groups, endpoints or tags', () => {
    render(
      <ModelCard
        model={pricingModel({ enable_groups: [] })}
        onClick={vi.fn()}
      />
    )
    expect(screen.queryByText('Groups')).not.toBeInTheDocument()
    expect(screen.queryByText('Endpoints')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('group', { name: 'Tags' })
    ).not.toBeInTheDocument()
  })

  it.each([
    { success_rate: 0, expected: '0.00%' },
    { success_rate: 99.8, expected: '99.80%' },
    { success_rate: Number.NaN, expected: '—' },
  ])(
    'shows $expected for the reported request success rate $success_rate',
    ({ success_rate, expected }) => {
      render(
        <ModelPerfBadge
          perf={{ avg_latency_ms: 1200, avg_tps: 42, success_rate }}
        />
      )
      const metrics = screen.getByLabelText(
        'Performance metrics for the last 24 hours'
      )
      expect(within(metrics).getAllByText(expected)[0]).toBeVisible()
      expect(within(metrics).getByText('Status')).toBeVisible()
      expect(within(metrics).getByText('1.20s')).toBeVisible()
      expect(within(metrics).getByText('42.0t/s')).toBeVisible()
    }
  )

  it('keeps group and recharge pricing correct when changing the token unit, including a free cache price', () => {
    const props = {
      model: pricingModel({ cache_ratio: 0 }),
      onClick: vi.fn(),
      selectedGroup: 'premium',
      showRechargePrice: true,
      priceRate: 3,
      usdExchangeRate: 6,
    }
    const { rerender } = render(<ModelCard {...props} tokenUnit='M' />)
    expect(screen.getByText('Input').parentElement).toHaveTextContent(
      /\$3\s*\/\s*1M/
    )
    expect(screen.getByText('Output').parentElement).toHaveTextContent(
      /\$9\s*\/\s*1M/
    )
    expect(screen.getByText('Cached').parentElement).toHaveTextContent(
      /\$0\s*\/\s*1M/
    )
    rerender(<ModelCard {...props} tokenUnit='K' />)
    expect(screen.getByText('Input').parentElement).toHaveTextContent(
      /\$0.003\s*\/\s*1K/
    )
    expect(screen.getByText('Output').parentElement).toHaveTextContent(
      /\$0.009\s*\/\s*1K/
    )
    expect(screen.getByText('Cached').parentElement).toHaveTextContent(
      /\$0\s*\/\s*1K/
    )
  })

  it('shows a per-request price with the selected group and recharge multiplier without a token unit', () => {
    render(
      <ModelCard
        model={pricingModel({ quota_type: 1, model_price: 0.4 })}
        onClick={vi.fn()}
        selectedGroup='premium'
        showRechargePrice
        priceRate={3}
        usdExchangeRate={6}
        tokenUnit='K'
      />
    )
    expect(screen.getByText(/\$0.6/)).toHaveTextContent(/\$0.6\s*\/\s*request/)
    expect(screen.queryByText(/1K|1M/)).not.toBeInTheDocument()
    expect(screen.getAllByText('Per Request')).toHaveLength(1)
    expect(screen.queryByText('Per-request')).not.toBeInTheDocument()
  })

  it('preserves expression prices and makes the selected token unit explicit', () => {
    render(
      <ModelCard
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr: 'tier("base", p * 3 + c * 15)',
        })}
        onClick={vi.fn()}
        tokenUnit='K'
        selectedGroup='premium'
        showRechargePrice
        priceRate={3}
        usdExchangeRate={6}
      />
    )
    expect(screen.getByText('Input').parentElement).toHaveTextContent(
      /\$0.0045\s*\/\s*1K/
    )
    expect(screen.getByText('Output').parentElement).toHaveTextContent(
      /\$0.0225\s*\/\s*1K/
    )
  })

  it('shows the cache read price of an expression model after its input and output prices', () => {
    render(
      <ModelCard
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr: 'tier("base", p * 0.15 + c * 0.6 + cr * 0.003)',
        })}
        onClick={vi.fn()}
        tokenUnit='M'
        selectedGroup='default'
      />
    )
    expect(screen.getByText('Input').parentElement).toHaveTextContent(
      /\$0.15\s*\/\s*1M/
    )
    expect(screen.getByText('Output').parentElement).toHaveTextContent(
      /\$0.6\s*\/\s*1M/
    )
    expect(screen.getByText('Cache Read').parentElement).toHaveTextContent(
      /\$0.003\s*\/\s*1M/
    )
  })

  it('shows the cache read price once when a plugin provider already lists it as a main price', () => {
    render(
      <ModelCard
        model={pricingModel({
          billing_plugin_variants: [
            {
              plugin_key: 'alpha',
              plugin_name: 'Alpha',
              billing_mode: 'tiered_expr',
              billing_expr: 'tier("base", p * 1 + c * 2 + cr * 0.5)',
              billing_usage_schema: {},
            },
          ],
        })}
        onClick={vi.fn()}
        tokenUnit='M'
        selectedGroup='default'
      />
    )
    expect(screen.getAllByText('Cache Read')).toHaveLength(1)
  })

  it('shows the cache read price of an expression model that prices nothing else', () => {
    render(
      <ModelCard
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr: 'tier("base", cr * 0.5)',
        })}
        onClick={vi.fn()}
        tokenUnit='M'
        selectedGroup='default'
      />
    )
    expect(screen.getByText('Cache Read').parentElement).toHaveTextContent(
      /\$0.5\s*\/\s*1M/
    )
  })

  it('keeps task price ranges in their actual usage unit instead of the selected token unit', () => {
    render(
      <ModelCard
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr:
            'u("mode") == "pro" ? tier("pro", u("seconds") * 0.8) : tier("std", u("seconds") * 0.4)',
          billing_usage_schema: {
            seconds: { type: 'number', unit: 'second' },
            mode: { enum: ['std', 'pro'] },
          },
        })}
        onClick={vi.fn()}
        tokenUnit='K'
      />
    )
    expect(screen.getByText(/0.4.*0.8/)).toHaveTextContent(/0.4 – \$0.8/)
    expect(screen.getByText(/^\/\s*s$/)).toBeVisible()
    expect(screen.queryByText(/1K|1M/)).not.toBeInTheDocument()
  })

  it('hides a task usage price left at zero while another usage price is set', () => {
    render(
      <ModelCard
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr: 'tier("base", u("count") * 0 + u("seconds") * 0.7)',
          billing_usage_schema: {
            count: {
              type: 'number',
              unit: 'count',
              description: { en: 'Per-task price' },
            },
            seconds: {
              type: 'number',
              unit: 'second',
              description: { en: 'Video generation unit price' },
            },
          },
        })}
        onClick={vi.fn()}
      />
    )
    expect(screen.getByText('Video generation unit price')).toBeVisible()
    expect(screen.queryByText('Per-task price')).not.toBeInTheDocument()
  })

  it('does not show the tier name of a single-tier task price', () => {
    render(
      <ModelCard
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr: 'tier("base", u("seconds") * 0.4)',
          billing_usage_schema: { seconds: { type: 'number', unit: 'second' } },
        })}
        onClick={vi.fn()}
      />
    )
    expect(screen.getByText(/^\$0\.4$/)).toBeVisible()
    expect(screen.queryByText('(base)')).not.toBeInTheDocument()
  })

  it('shows the unconfigured usage message without inventing a token price', () => {
    render(
      <ModelCard
        model={pricingModel({
          billing_usage_schema: { seconds: { type: 'number', unit: 'second' } },
        })}
        onClick={vi.fn()}
      />
    )
    expect(
      screen.getByText('Usage-based billing · price not configured')
    ).toBeVisible()
    expect(screen.queryByText('Input')).not.toBeInTheDocument()
  })

  it('shows a spaced task token range with its unit when an example price is present', () => {
    render(
      <ModelCard
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr:
            'u("mode") == "pro" ? tier("pro", u("tokens") * 70 / 1000000) : tier("std", u("tokens") * 42 / 1000000)',
          billing_usage_schema: {
            tokens: { type: 'number', unit: 'token' },
            mode: { enum: ['std', 'pro'] },
          },
          billing_usage_examples: [
            { label: '480p · 5s', facts: { tokens: 48000, mode: 'std' } },
          ],
        })}
        onClick={vi.fn()}
        tokenUnit='K'
      />
    )
    expect(screen.getByText('$42 – $70').parentElement).toHaveTextContent(
      '$42 – $70 / 1M token'
    )
    expect(screen.getByText(/480p · 5s ≈/)).toBeVisible()
  })

  it('keeps an unrecognized expression visible with the special billing message', () => {
    const expression =
      'u("seconds") > 30 ? tier("long", u("seconds") * 0.3) : tier("short", u("seconds") * 0.4)'
    render(
      <ModelCard
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr: expression,
          billing_usage_schema: { seconds: { type: 'number', unit: 'second' } },
        })}
        onClick={vi.fn()}
      />
    )
    expect(screen.getByText('Special billing expression')).toBeVisible()
    expect(screen.getByText(expression)).toBeVisible()
  })

  it('opens the model from details', async () => {
    const onModelClick = vi.fn()
    render(
      <QueryClientProvider client={queryClient}>
        <ModelCardGrid models={[pricingModel()]} onModelClick={onModelClick} />
      </QueryClientProvider>
    )
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Details' }))
    expect(onModelClick).toHaveBeenCalledTimes(1)
    expect(onModelClick).toHaveBeenLastCalledWith('example-model')
  })

  it.each([undefined, 'marketplace'] as const)(
    'paginates %s model cards and disables navigation at both boundaries',
    async (appearance) => {
      const models = Array.from({ length: 21 }, (_, index) =>
        pricingModel({ id: index + 1, model_name: `model-${index + 1}` })
      )
      const user = userEvent.setup()
      render(
        <QueryClientProvider client={queryClient}>
          <ModelCardGrid
            appearance={appearance}
            models={models}
            onModelClick={vi.fn()}
          />
        </QueryClientProvider>
      )
      const previousLabel =
        appearance === 'marketplace' ? 'Go to previous page' : 'Previous page'
      const nextLabel =
        appearance === 'marketplace' ? 'Go to next page' : 'Next page'
      expect(screen.getByRole('button', { name: previousLabel })).toBeDisabled()
      expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(20)
      await user.click(screen.getByRole('button', { name: nextLabel }))
      expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1)
      expect(screen.getByRole('heading', { name: 'model-21' })).toBeVisible()
      expect(screen.getByRole('button', { name: nextLabel })).toBeDisabled()
      await user.click(screen.getByRole('button', { name: previousLabel }))
      expect(screen.getByRole('heading', { name: 'model-1' })).toBeVisible()
    }
  )

  it('switches the card grid to three columns at the xl breakpoint instead of 2xl', () => {
    queryClient.setQueryData(['perf-metrics-summary', 24, ['example-model']], {
      success: true,
      data: { models: [] },
    })
    render(
      <QueryClientProvider client={queryClient}>
        <ModelCardGrid models={[pricingModel()]} onModelClick={vi.fn()} />
      </QueryClientProvider>
    )
    const grid = screen
      .getByRole('heading', { name: 'example-model' })
      .closest('.grid')
    expect(grid).toHaveClass('xl:grid-cols-3')
    expect(grid).not.toHaveClass('2xl:grid-cols-3')
    expect(grid).not.toHaveClass('min-[1440px]:grid-cols-3')
  })

  it('shows only sparse valid samples in chronological order without placeholder bars', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-07T12:00:00.000Z'))
    const currentHourStart = Math.floor(Date.now() / 1000 / 3600) * 3600

    render(
      <ModelPerfBadge
        perf={{
          avg_latency_ms: 1200,
          avg_tps: 42,
          success_rate: 100,
          window_start: currentHourStart - 23 * 3600,
          recent_success_series: [
            { ts: currentHourStart, success_rate: 100 },
            { ts: currentHourStart - 5 * 3600, success_rate: 80 },
            { ts: currentHourStart - 3 * 3600, success_rate: 0 },
          ],
        }}
      />
    )

    const spans = [
      ...screen.getByRole('img', {
        name: 'Success rate',
      }).children,
    ]
    expect(spans).toHaveLength(3)
    expect(spans[0]).toHaveClass('bg-amber-500')
    expect(spans[1]).toHaveClass('bg-red-500')
    expect(spans[2]).toHaveClass('bg-emerald-500')
    vi.useRealTimers()
  })

  it('skips invalid samples without inserting gaps or dropping a zero success rate', () => {
    const windowStart = Date.parse('2026-09-07T00:00:00.000Z') / 1000
    render(
      <ModelPerfBadge
        perf={{
          avg_latency_ms: 1200,
          avg_tps: 42,
          success_rate: 50,
          window_start: windowStart,
          recent_success_series: [
            { ts: windowStart, success_rate: 100 },
            { ts: windowStart + 3600, success_rate: Number.NaN },
            { ts: windowStart + 2 * 3600, success_rate: -1 },
            { ts: windowStart + 3 * 3600, success_rate: 101 },
            {
              ts: windowStart + 4 * 3600,
              success_rate: Number.POSITIVE_INFINITY,
            },
            { ts: windowStart + 5 * 3600, success_rate: 0 },
            { ts: Number.NaN, success_rate: 100 },
          ],
        }}
      />
    )

    const spans = [
      ...screen.getByRole('img', {
        name: 'Success rate',
      }).children,
    ]
    expect(spans).toHaveLength(2)
    expect(spans[0]).toHaveClass('bg-emerald-500')
    expect(spans[1]).toHaveClass('bg-red-500')
  })

  it('shows the latest 24 valid samples without requiring hourly window metadata or mutating the series', () => {
    const recentSeries = [
      { ts: 0, success_rate: 0 },
      ...Array.from({ length: 24 }, (_, index) => ({
        ts: (index + 1) * 7200,
        success_rate: 100,
      })),
      { ts: 25 * 7200, success_rate: Number.NaN },
    ].reverse()
    const originalSeries = [...recentSeries]
    render(
      <ModelPerfBadge
        perf={{
          avg_latency_ms: 1200,
          avg_tps: 42,
          success_rate: 100,
          recent_success_series: recentSeries,
        }}
      />
    )

    const spans = [
      ...screen.getByRole('img', {
        name: 'Success rate',
      }).children,
    ]
    expect(spans).toHaveLength(24)
    spans.forEach((sample) => {
      expect(sample).toHaveClass('bg-emerald-500')
    })
    expect(recentSeries).toEqual(originalSeries)
  })

  it.each([undefined, [], [{ ts: 3600, success_rate: Number.NaN }]])(
    'shows an empty state without bars when the series has no valid samples: %j',
    (series) => {
      render(
        <ModelPerfBadge
          perf={{
            avg_latency_ms: 1200,
            avg_tps: 42,
            success_rate: 100,
            recent_success_series: series,
          }}
        />
      )

      const statusStrip = screen.getByRole('img', {
        name: 'No performance data available',
      })
      expect(statusStrip).toHaveTextContent('—')
      expect(statusStrip.querySelectorAll('[aria-hidden]')).toHaveLength(0)
    }
  )

  it('shows a single server sample without padding when the browser clock is a day ahead', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-07T12:37:00.000Z'))
    const currentHourStart = Math.floor(Date.now() / 1000 / 3600) * 3600

    render(
      <ModelPerfBadge
        perf={{
          avg_latency_ms: 1200,
          avg_tps: 42,
          success_rate: 80,
          window_start: currentHourStart - 47 * 3600,
          recent_success_series: [
            { ts: currentHourStart - 29 * 3600, success_rate: 80 },
          ],
        }}
      />
    )

    const spans = [
      ...screen.getByRole('img', {
        name: 'Success rate',
      }).children,
    ]
    expect(spans).toHaveLength(1)
    expect(spans[0]).toHaveClass('bg-amber-500')
    vi.useRealTimers()
  })
})

it.each([undefined, 'marketplace'] as const)(
  'switches %s cards from prices to configured ratios, preserving a free cache ratio',
  (appearance) => {
    const model = pricingModel({
      model_ratio: 2,
      completion_ratio: 3,
      cache_ratio: 0,
    })
    const { rerender } = render(
      <ModelCard appearance={appearance} model={model} onClick={vi.fn()} />
    )
    expect(screen.queryByLabelText('Pricing Ratios')).not.toBeInTheDocument()
    rerender(
      <ModelCard
        appearance={appearance}
        model={model}
        onClick={vi.fn()}
        showRatios
      />
    )
    const ratios = screen.getByLabelText('Pricing Ratios')
    expect(within(ratios).getByText('2×')).toBeVisible()
    expect(within(ratios).getByText('3×')).toBeVisible()
    expect(within(ratios).getByText('0×')).toBeVisible()
    expect(within(ratios).queryByText(/\$/)).not.toBeInTheDocument()
  }
)

it('does not present legacy ratios as expression pricing', () => {
  render(
    <ModelCard
      model={pricingModel({
        billing_mode: 'tiered_expr',
        billing_expr: 'tier("request", fixed(0.01))',
      })}
      onClick={vi.fn()}
      showRatios
    />
  )
  expect(screen.queryByLabelText('Pricing Ratios')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Details' })).toBeEnabled()
})

it('merges group and ratio cells across pricing tiers', () => {
  render(
    <QueryClientProvider client={queryClient}>
      <ModelDetailsContent
        model={pricingModel({
          billing_mode: 'tiered_expr',
          billing_expr:
            'len <= 100000 ? tier("short", p * 2 + c * 10) : tier("long", p * 4 + c * 20)',
        })}
        groupRatio={{ default: 1.65 }}
        usableGroup={{ default: { desc: '', ratio: 1.65 } }}
        endpointMap={{}}
        autoGroups={[]}
        priceRate={1}
        usdExchangeRate={1}
        tokenUnit='M'
      />
    </QueryClientProvider>
  )
  const table = screen.getByRole('table')
  expect(within(table).getByText('default')).toHaveAttribute('rowspan', '2')
  expect(within(table).getByText('1.65×')).toHaveAttribute('rowspan', '2')
  expect(within(table).getByText('Official pricing')).toHaveAttribute(
    'rowspan',
    '2'
  )
})
