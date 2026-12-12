import { describe, expect, test } from 'vitest'

import type { ModelOrder, PricingModel } from '@/features/pricing/types'

import { selectHomepageModels } from '../lib/homepage-models'

function model(modelName: string, enableGroups = ['default']): PricingModel {
  return {
    id: 1,
    model_name: modelName,
    quota_type: 0,
    model_ratio: 1,
    completion_ratio: 1,
    enable_groups: enableGroups,
  }
}

describe('homepage model selection', () => {
  test('uses the saved model-square order and fills missing entries by name', () => {
    const models = [
      model('delta'),
      model('hidden', []),
      model('alpha'),
      model('gamma'),
      model('beta'),
    ]
    const order: ModelOrder = {
      recommended: ['gamma', 'retired', 'beta'],
      requests: [],
      tokens: [],
    }

    expect(
      selectHomepageModels(models, order).map((item) => item.model_name)
    ).toEqual(['gamma', 'beta', 'alpha', 'delta'])
  })

  test('shows at most eight models in the configured order', () => {
    const models = Array.from({ length: 10 }, (_, index) =>
      model(`model-${index}`)
    )
    const order: ModelOrder = {
      recommended: models.map((item) => item.model_name).reverse(),
      requests: [],
      tokens: [],
    }

    expect(
      selectHomepageModels(models, order).map((item) => item.model_name)
    ).toEqual([
      'model-9',
      'model-8',
      'model-7',
      'model-6',
      'model-5',
      'model-4',
      'model-3',
      'model-2',
    ])
  })
})
