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
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute('/_authenticated/canvas')({
  component: CanvasPage,
})

function CanvasPage() {
  const { t } = useTranslation()
  return (
    <iframe
      src='https://img.faxiaoli.com'
      title={t('Infinite Canvas')}
      // The fixed cross-origin app needs scripts and its own origin for login/storage.
      // eslint-disable-next-line react/iframe-missing-sandbox
      sandbox='allow-scripts allow-same-origin allow-forms allow-popups allow-downloads'
      className='h-full min-h-0 w-full flex-1 border-0'
      allow='clipboard-write; fullscreen'
      referrerPolicy='no-referrer'
    />
  )
}
