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
import { ArrowRight, CircleAlert, Search, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { EmptyIllustration } from '@/components/empty-illustration'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'

interface EmptyMessage {
  icon: LucideIcon
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
}

export type TableEmptyState =
  | { title: string; onRetry: () => void }
  | { onClearFilters: () => void }
  | EmptyMessage

export function DataTableEmptyState({
  state,
  busy,
}: {
  state: TableEmptyState
  busy?: boolean
}) {
  const { t } = useTranslation()
  const failed = 'onRetry' in state
  let message: EmptyMessage
  if (failed) {
    message = {
      icon: CircleAlert,
      title: state.title,
      action: { label: t('Retry'), onClick: state.onRetry },
    }
  } else if ('onClearFilters' in state) {
    message = {
      icon: Search,
      title: t('No records match your filters'),
      description: t('Try a wider date range or clear your filters.'),
      action: { label: t('Clear filters'), onClick: state.onClearFilters },
    }
  } else {
    message = state
  }
  const { icon, title, description, action } = message

  return (
    <div
      className='flex min-h-0 flex-1 flex-col overflow-y-auto'
      aria-busy={busy}
    >
      <Empty className='my-auto flex-none gap-3 px-4 py-5'>
        <EmptyIllustration icon={icon} />
        <EmptyHeader role={failed ? 'alert' : 'status'} className='gap-1.5'>
          <EmptyTitle className='text-foreground text-sm font-medium sm:text-[15px]'>
            {title}
          </EmptyTitle>
          {description && (
            <EmptyDescription className='text-[13px] leading-5'>
              {description}
            </EmptyDescription>
          )}
        </EmptyHeader>
        {action && (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            disabled={busy}
            onClick={action.onClick}
            className='group mt-1 bg-blue-500/10 text-xs font-normal text-blue-700 hover:bg-blue-500/15 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-300'
          >
            {action.label}
            <ArrowRight
              aria-hidden
              className='size-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5'
            />
          </Button>
        )}
      </Empty>
    </div>
  )
}
