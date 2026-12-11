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
  isValidLocalizedDescription,
  resolveLocalizedDescription,
} from './localized-description'

export type GroupDisplayNames = Record<string, string | Record<string, string>>

export function parseGroupDisplayNames(
  value: string
): GroupDisplayNames | null {
  try {
    const parsed: unknown = JSON.parse(value || '{}')
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
      return null
    for (const [group, label] of Object.entries(parsed)) {
      if (!group.trim() || group === 'auto' || group === '__proto__')
        return null
      if (typeof label === 'string') {
        if (!isValidLocalizedDescription(label)) return null
      } else {
        if (
          !label ||
          typeof label !== 'object' ||
          Array.isArray(label) ||
          !isValidLocalizedDescription(JSON.stringify(label))
        )
          return null
      }
    }
    return parsed as GroupDisplayNames
  } catch {
    return null
  }
}

export function groupDisplayName(
  group: string,
  names: GroupDisplayNames | undefined,
  language: string,
  fallback = group
): string {
  if (!names || !Object.hasOwn(names, group)) return fallback
  const value = names[group]
  return (
    resolveLocalizedDescription(
      typeof value === 'string' ? value : JSON.stringify(value),
      language
    ) || fallback
  )
}
