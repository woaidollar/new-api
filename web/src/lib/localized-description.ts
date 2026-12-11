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
import {
  convertDetectedLanguage,
  INTERFACE_LANGUAGE_OPTIONS,
} from '@/i18n/languages'

import { resolveLocalizedText } from './localized-text'

export const LOCALIZED_DESCRIPTION_ERROR =
  'Use plain text or a JSON object with language codes and text values. Include at least one non-empty translation.'

// Description fields remain strings in the API and database. Only the display
// layer resolves their optional JSON form; editing always keeps the original.
function descriptionLanguage(language: string): string {
  const normalized = language.trim().replaceAll('_', '-').toLowerCase()
  return convertDetectedLanguage(normalized).split('-')[0]
}

function parseDescription(
  value: string
): string | Record<string, string> | null {
  if (!value.trimStart().startsWith('{')) return value

  try {
    const parsed: unknown = JSON.parse(value)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null
    }
    const texts: Record<string, string> = Object.create(null)
    for (const [key, text] of Object.entries(parsed)) {
      const language = descriptionLanguage(key)
      if (
        typeof text !== 'string' ||
        (language !== 'default' &&
          !INTERFACE_LANGUAGE_OPTIONS.some(
            (option) => option.code === language
          ))
      ) {
        return null
      }
      if (text.trim()) texts[language] = text
    }
    return Object.keys(texts).length ? texts : null
  } catch {
    return null
  }
}

export function isValidLocalizedDescription(value: string): boolean {
  return parseDescription(value) !== null
}

/** Current language → default → English → Simplified Chinese → another translation. */
export function resolveLocalizedDescription(
  value: string | null | undefined,
  language: string
): string {
  const parsed = parseDescription(value ?? '')
  if (typeof parsed === 'string') return parsed
  if (!parsed) return ''
  return (
    parsed[descriptionLanguage(language)] ||
    parsed.default ||
    parsed.en ||
    parsed.zhCN ||
    resolveLocalizedText(parsed, language)
  )
}
