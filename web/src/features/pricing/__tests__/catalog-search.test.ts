import { describe, expect, it } from 'vitest'

import { filterBySearch } from '../lib/filters'
import type { PricingModel } from '../types'

const models = [
  {
    model_name: 'image-one',
    vendor_name: 'Example',
    tags: 'creative',
    supported_endpoint_types: ['image-generation'],
  },
  { model_name: 'text-one', supported_endpoint_types: ['openai'] },
] as PricingModel[]

describe('catalog search', () => {
  it('matches endpoint types ignoring case and surrounding whitespace', () => {
    expect(filterBySearch(models, ' IMAGE-GENERATION ')).toEqual([models[0]])
  })
  it('keeps all models for a whitespace-only query', () => {
    expect(filterBySearch(models, '   ')).toEqual(models)
  })
  it('matches provider, tags and model name, and returns no unrelated results', () => {
    for (const query of ['Example', 'creative', 'image-one']) {
      expect(filterBySearch(models, query)).toEqual([models[0]])
    }
    expect(filterBySearch(models, 'missing')).toEqual([])
  })
})
