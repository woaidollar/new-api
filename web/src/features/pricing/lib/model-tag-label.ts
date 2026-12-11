import type { TFunction } from 'i18next'

import { convertDetectedLanguage } from '@/i18n/languages'

const MODEL_TAG_KEYS: Record<string, string> = {
  reasoning: 'Reasoning',
  推理: 'Reasoning',
  tools: 'Tools',
  tool: 'Tools',
  工具: 'Tools',
  file: 'File',
  files: 'File',
  文件: 'File',
  檔案: 'File',
  'open weights': 'Open weights',
  'open-weight': 'Open weights',
  open_weight: 'Open weights',
  开源权重: 'Open weights',
  開源權重: 'Open weights',
  multimodal: 'Multimodal',
  多模态: 'Multimodal',
  多模態: 'Multimodal',
  audio: 'Audio',
  音频: 'Audio',
  音訊: 'Audio',
  音頻: 'Audio',
  video: 'Video',
  视频: 'Video',
  視頻: 'Video',
  影片: 'Video',
  image: 'Image',
  图片: 'Image',
  圖片: 'Image',
  圖像: 'Image',
}

const DEPRECATED_TAGS = new Set(['deprecated', '已弃用', '已棄用'])

export function isDeprecatedModelTag(tag: string): boolean {
  return DEPRECATED_TAGS.has(tag.trim().toLowerCase())
}

/** Show model capability tags in Chinese, English, or Traditional Chinese. */
export function getModelTagLabel(
  tag: string,
  language: string | undefined,
  t: TFunction
): string {
  if (/^[\d.]+[kmb]$/i.test(tag)) return tag.toUpperCase()

  const key = MODEL_TAG_KEYS[tag.toLowerCase()] ?? tag
  const detectedLanguage = convertDetectedLanguage(language || 'en')
  const targetLanguage =
    detectedLanguage === 'zhCN' || detectedLanguage === 'zhTW'
      ? detectedLanguage
      : 'en'
  return t(key, { lng: targetLanguage, defaultValue: key })
}
