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
import { memo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Skeleton } from '@/components/ui/skeleton'
import { useAnnouncements } from '@/features/dashboard/hooks/use-status-data'
import { getPreviewText } from '@/features/dashboard/lib'
import type { AnnouncementItem } from '@/features/dashboard/types'
import { getAnnouncementColorClass } from '@/lib/colors'
import { resolveLocalizedDescription } from '@/lib/localized-description'
import { formatDateTimeObject } from '@/lib/time'
import { cn } from '@/lib/utils'

import { AnnouncementDetailModal } from './announcement-detail-dialog'

const AnnouncementStatusDot = memo(function AnnouncementStatusDot(props: {
  type?: string
}) {
  return (
    <span
      className={cn(
        'mt-1.5 inline-block size-2 shrink-0 rounded-full',
        getAnnouncementColorClass(props.type)
      )}
    />
  )
})

export function AnnouncementsPanel() {
  const { t, i18n } = useTranslation()
  const { items: list, loading } = useAnnouncements()
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<AnnouncementItem | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleAnnouncementClick = (item: AnnouncementItem) => {
    setSelectedAnnouncement(item)
    setIsDialogOpen(true)
  }

  if (loading) return <Skeleton className='h-12' />
  if (!list.length) {
    return (
      <p className='text-muted-foreground text-xs'>
        {t('No announcements at this time')}
      </p>
    )
  }

  return (
    <>
      <ul className='divide-border/60 max-h-60 divide-y overflow-y-auto'>
        {list.map((item, idx) => (
          <li key={item.id ?? idx}>
            <button
              type='button'
              onClick={() => handleAnnouncementClick(item)}
              className='hover:text-primary flex w-full items-start gap-2 py-2 text-start transition-colors focus-visible:ring-2 focus-visible:ring-inset'
            >
              <AnnouncementStatusDot type={item.type} />
              <span className='min-w-0 space-y-1'>
                <span className='line-clamp-2 text-sm wrap-anywhere'>
                  {getPreviewText(
                    resolveLocalizedDescription(item.content, i18n.language)
                  )}
                </span>
                {item.publishDate && (
                  <time className='text-muted-foreground block text-xs'>
                    {formatDateTimeObject(new Date(item.publishDate))}
                  </time>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <AnnouncementDetailModal
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        announcement={selectedAnnouncement}
      />
    </>
  )
}
