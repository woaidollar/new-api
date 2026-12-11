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
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'

import { NotificationPopover } from '../notification-popover'

const originalGetAnimations = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  'getAnimations'
)
beforeAll(() =>
  Object.defineProperty(HTMLElement.prototype, 'getAnimations', {
    configurable: true,
    value: () => [],
  })
)
afterAll(() => {
  if (originalGetAnimations)
    Object.defineProperty(
      HTMLElement.prototype,
      'getAnimations',
      originalGetAnimations
    )
  else Reflect.deleteProperty(HTMLElement.prototype, 'getAnimations')
})

it.each(['notice', 'announcements'] as const)(
  'switches %s content in an already open notification panel',
  async (tab) => {
    const language = createInstance()
    await language.init({ lng: 'en', resources: { en: { translation: {} } } })
    const content = JSON.stringify({
      en: 'Maintenance completed',
      zhCN: '维护已完成',
    })
    const extra = JSON.stringify({ en: 'Service restored', zhCN: '服务已恢复' })
    render(
      <I18nextProvider i18n={language}>
        <NotificationPopover
          open
          onOpenChange={vi.fn()}
          unreadCount={0}
          activeTab={tab}
          onTabChange={vi.fn()}
          notice={content}
          announcements={[{ id: 1, content, extra }]}
          loading={false}
        />
      </I18nextProvider>
    )
    expect(await screen.findByText('Maintenance completed')).toBeVisible()
    await act(async () => {
      await language.changeLanguage('zhCN')
    })
    expect(await screen.findByText('维护已完成')).toBeVisible()
    expect(screen.queryByText('Maintenance completed')).not.toBeInTheDocument()
    if (tab === 'announcements')
      expect(await screen.findByText('服务已恢复')).toBeVisible()
  }
)
