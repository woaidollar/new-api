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
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, expect, it, vi } from 'vitest'

import { GroupBadge } from '@/components/group-badge'
import { GroupSelector } from '@/components/model-group-selector'
import {
  groupDisplayName,
  parseGroupDisplayNames,
} from '@/lib/group-display-names'
import { mapStatusDataToConfig } from '@/lib/status-query'
import { useSystemConfigStore } from '@/stores/system-config-store'

const initialConfig = useSystemConfigStore.getState().config
const labels = { vip: { en: 'Premium', zhCN: '高级会员' } }

afterEach(() => {
  useSystemConfigStore.getState().setConfig(initialConfig)
})

it('loads configured translations and switches the visible label without changing the selected group identifier', async () => {
  const language = createInstance()
  await language.init({ lng: 'en', resources: { en: { translation: {} } } })
  useSystemConfigStore
    .getState()
    .setConfig(
      mapStatusDataToConfig({ group_display_names: JSON.stringify(labels) })
    )
  const select = vi.fn()
  render(
    <I18nextProvider i18n={language}>
      <GroupSelector
        groups={[{ value: 'vip', label: 'vip' }]}
        selectedGroup='default'
        onGroupChange={select}
      />
    </I18nextProvider>
  )
  await userEvent.click(screen.getByRole('combobox'))
  await userEvent.click(screen.getByRole('option', { name: 'Premium' }))
  expect(select).toHaveBeenCalledWith('vip')
  await act(async () => {
    await language.changeLanguage('zhCN')
  })
  await userEvent.click(screen.getByRole('combobox'))
  expect(screen.getByRole('option', { name: '高级会员' })).toBeVisible()
})

it('rejects invalid label objects and falls back to original group identifiers', () => {
  expect(parseGroupDisplayNames('{"vip":12}')).toBeNull()
  expect(parseGroupDisplayNames('{"vip":{"en":42}}')).toBeNull()
  expect(groupDisplayName('svip', labels, 'en')).toBe('svip')
  expect(groupDisplayName('vip', labels, 'ja')).toBe('Premium')
})

it('keeps badge copy text as the internal identifier when displaying a translated label', () => {
  useSystemConfigStore.getState().setConfig({ groupDisplayNames: labels })
  render(<GroupBadge group='vip' copyable />)
  expect(screen.getByText('Premium').closest('[title]')).toHaveAttribute(
    'title',
    'Click to copy: vip'
  )
})
