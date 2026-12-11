import { expect, test } from 'vitest'

import type { ModelOrder, PricingModel } from '@/features/pricing/types'

import { selectQuickstartModel } from '../lib/quickstart-model'

const openai: PricingModel = {
  id: 1,
  model_name: 'gpt-4.1',
  vendor_name: 'OpenAI',
  quota_type: 0,
  model_ratio: 1,
  completion_ratio: 4,
  enable_groups: ['openai-standard'],
  tags: 'reasoning,tools',
}

test('chooses the highest token usage among eligible OpenAI models and follows updated rankings', () => {
  const popular = { ...openai, id: 2, model_name: 'gpt-5' }
  const missingTools = { ...openai, model_name: 'gpt-4o', tags: 'reasoning' }
  const otherVendor = {
    ...openai,
    model_name: 'claude-sonnet',
    vendor_name: 'Anthropic',
  }
  const models = [openai, missingTools, otherVendor, popular]
  const order: ModelOrder = {
    recommended: [openai.model_name, popular.model_name],
    requests: [openai.model_name, popular.model_name],
    tokens: [
      otherVendor.model_name,
      missingTools.model_name,
      popular.model_name,
      openai.model_name,
    ],
  }
  expect(selectQuickstartModel(models, order)).toBe(popular)
  expect(
    selectQuickstartModel(models, {
      ...order,
      tokens: [openai.model_name, popular.model_name],
    })
  ).toBe(openai)
})

test.each(['推理,工具', 'Reasoning,Tools', 'reasoning;tool'])(
  'selects OpenAI models with both capability tags: %s',
  (tags) => {
    const matching = { ...openai, tags }
    expect(
      selectQuickstartModel([
        { ...openai, tags: undefined },
        { ...openai, tags: 'reasoning' },
        { ...openai, tags: 'tools' },
        matching,
      ])
    ).toBe(matching)
  }
)

test('returns no example when no model has both reasoning and tools tags', () => {
  expect(
    selectQuickstartModel([
      { ...openai, tags: 'reasoning' },
      { ...openai, tags: 'tools' },
    ])
  ).toBeUndefined()
})

test('selects the available OpenAI text model with its original price and groups instead of the first media model', () => {
  expect(
    selectQuickstartModel([
      {
        ...openai,
        model_name: 'seedance',
        vendor_name: 'ByteDance',
        quota_type: 1,
      },
      { ...openai, model_name: 'gpt-image-1' },
      { ...openai, model_name: 'gpt-4o', enable_groups: [] },
      openai,
    ])
  ).toBe(openai)
})

test('recognizes standard OpenAI model IDs without vendor metadata but respects an explicit different vendor', () => {
  const withoutVendor = { ...openai, vendor_name: undefined }
  expect(selectQuickstartModel([withoutVendor])).toBe(withoutVendor)
  expect(
    selectQuickstartModel([{ ...openai, vendor_name: 'Other' }])
  ).toBeUndefined()
})

test('does not substitute another vendor or invent a model when no OpenAI text model is available', () => {
  expect(selectQuickstartModel([])).toBeUndefined()
  expect(
    selectQuickstartModel([
      { ...openai, model_name: 'claude-sonnet', vendor_name: 'Anthropic' },
      { ...openai, model_name: 'sora', quota_type: 1 },
    ])
  ).toBeUndefined()
})
