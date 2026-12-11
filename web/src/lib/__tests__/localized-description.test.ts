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
import { describe, expect, it } from 'vitest'

import {
  isValidLocalizedDescription,
  resolveLocalizedDescription,
} from '../localized-description'

const translations = {
  zhCN: '简体介绍',
  zhTW: '繁體介紹',
  en: 'English description',
  fr: 'Description française',
  ru: 'Описание',
  ja: '日本語の説明',
  vi: 'Mô tả',
}

describe('stored multilingual descriptions', () => {
  it.each(Object.entries(translations))(
    'selects the %s translation',
    (language, text) => {
      expect(
        resolveLocalizedDescription(JSON.stringify(translations), language)
      ).toBe(text)
    }
  )

  it.each([
    ['zh-CN', 'zhCN'],
    ['zh-TW', 'zhTW'],
    ['zh-Hant', 'zhTW'],
    ['zh_Hans', 'zhCN'],
    ['en-US', 'en'],
  ])('matches locale alias %s to %s', (alias, code) => {
    const text = translations[code as keyof typeof translations]
    expect(
      resolveLocalizedDescription(JSON.stringify({ [alias]: text }), code)
    ).toBe(text)
    expect(
      resolveLocalizedDescription(JSON.stringify(translations), alias)
    ).toBe(text)
  })

  it('preserves ordinary descriptions and Markdown verbatim', () => {
    const text = '[Guide](https://example.com) **Model**\nDetails'
    expect(isValidLocalizedDescription(text)).toBe(true)
    expect(resolveLocalizedDescription(text, 'ja')).toBe(text)
  })

  it.each([
    [{ ja: '日本語', default: 'Default', en: 'English' }, 'ja', '日本語'],
    [{ default: 'Default', en: 'English' }, 'vi', 'Default'],
    [{ en: 'English', zhCN: '中文' }, 'vi', 'English'],
    [{ zhCN: '中文', ja: '日本語' }, 'vi', '中文'],
    [{ ja: '日本語' }, 'invalid', '日本語'],
    [{ ja: '  ', en: 'English' }, 'ja', 'English'],
  ])(
    'uses the documented fallback for %j in %s',
    (value, language, expected) => {
      expect(resolveLocalizedDescription(JSON.stringify(value), language)).toBe(
        expected
      )
    }
  )

  it.each([
    '{"en":',
    '{"en":42}',
    '{}',
    '{"en":" "}',
    '{"eng":"Text"}',
    '{"en":{"text":"Text"}}',
  ])('rejects invalid language JSON without exposing it: %s', (value) => {
    expect(isValidLocalizedDescription(value)).toBe(false)
    expect(resolveLocalizedDescription(value, 'en')).toBe('')
  })

  it('allows an empty optional description', () => {
    expect(isValidLocalizedDescription('')).toBe(true)
    expect(resolveLocalizedDescription(undefined, 'en')).toBe('')
  })
})
