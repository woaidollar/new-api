import { parseTags, sortModels } from '@/features/pricing/lib/filters'
import type { ModelOrder, PricingModel } from '@/features/pricing/types'

/** Use the most token-used eligible OpenAI model in all coding examples. */
export function selectQuickstartModel(
  models: PricingModel[],
  modelOrder?: ModelOrder
) {
  return sortModels(models, 'tokens', modelOrder).find((model) => {
    const vendor = model.vendor_name?.trim().toLowerCase()
    const name = model.model_name.replace(/^openai\//i, '')
    const isOpenAI = vendor
      ? vendor === 'openai'
      : /^(gpt-|chatgpt-|o[134](?:-|$))/i.test(name)
    const tags = parseTags(model.tags).map((tag) => tag.toLowerCase())
    const hasReasoning = tags.some(
      (tag) => tag === 'reasoning' || tag === '推理'
    )
    const hasTools = tags.some((tag) => ['tools', 'tool', '工具'].includes(tag))
    return (
      isOpenAI &&
      hasReasoning &&
      hasTools &&
      model.enable_groups.length > 0 &&
      model.quota_type === 0 &&
      model.ordinary_pricing !== false &&
      !model.billing_usage_schema &&
      (!model.output_modalities?.length ||
        model.output_modalities.includes('text')) &&
      !/image|video|audio|tts|whisper|embedding|rerank|sora|dall-e/i.test(name)
    )
  })
}
