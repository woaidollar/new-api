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
import { EXCLUDED_GROUPS } from '../constants'
import type { PricingModel } from '../types'

export type ModelCategory = 'text' | 'image' | 'video'

export function getGroupCategory(group: string): ModelCategory {
  if (/(图片|图像|生图|出图|\bimages?\b|\bimg\b)/i.test(group)) {
    return 'image'
  }
  if (/(视频|\bvideos?\b)/i.test(group)) return 'video'
  return 'text'
}

export function modelMatchesCategory(
  model: PricingModel,
  category: ModelCategory
): boolean {
  const groups = (model.enable_groups ?? []).filter(
    (group) => !EXCLUDED_GROUPS.includes(group)
  )
  if (category === 'text') {
    return groups.some((group) => getGroupCategory(group) === 'text')
  }
  return groups.some((group) => getGroupCategory(group) === category)
}

export function getModelsForCategory(
  models: PricingModel[],
  category: ModelCategory
): PricingModel[] {
  return models.filter((model) => modelMatchesCategory(model, category))
}

export function getGroupsForModels(models: PricingModel[]): string[] {
  return [
    ...new Set(
      models.flatMap((model) =>
        (model.enable_groups ?? []).filter(
          (group) => !EXCLUDED_GROUPS.includes(group)
        )
      )
    ),
  ].sort((a, b) => a.localeCompare(b, 'en'))
}
