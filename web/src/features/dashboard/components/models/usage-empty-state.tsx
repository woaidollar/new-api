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
import { ArrowRight, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { EmptyIllustration } from '@/components/empty-illustration'
import { Button } from '@/components/ui/button'

import type { FlowMetric } from '../../types'

export function UsageEmptyState(props: {
  metric: FlowMetric
  onClearFilters?: () => void
}) {
  const { t } = useTranslation()
  const hints = {
    quota: t('After an API call, spending trends by model will appear here.'),
    requests: t('After an API call, request counts by model will appear here.'),
    tokens: t('After an API call, token usage by model will appear here.'),
  }
  return (
    <div className='flex h-full flex-col items-center justify-center gap-1.5 px-3 py-3 text-center text-balance'>
      <EmptyIllustration icon={props.onClearFilters ? Search : undefined} />
      <div aria-live='polite' className='space-y-1.5'>
        <h3 className='text-sm font-medium sm:text-[15px]'>
          {props.onClearFilters
            ? t('No calls match your filters')
            : t('No model calls in this period')}
        </h3>
        <p className='text-muted-foreground text-xs leading-5'>
          {props.onClearFilters
            ? t('Try a wider date range or clear your filters.')
            : hints[props.metric]}
        </p>
      </div>
      {props.onClearFilters && (
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='group mt-2 bg-blue-500/10 text-xs font-normal text-blue-700 hover:bg-blue-500/15 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-300'
          onClick={() => props.onClearFilters?.()}
        >
          {t('Clear filters')}
          <ArrowRight className='size-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5' />
        </Button>
      )}
    </div>
  )
}

export function RankingEmptyState({ filtered }: { filtered: boolean }) {
  const { t } = useTranslation()
  return (
    <div className='flex items-center justify-center gap-2 pt-3 text-center text-balance sm:flex-col sm:pt-6 sm:pb-3'>
      <svg
        viewBox='0 0 100 66'
        fill='none'
        aria-hidden='true'
        className='w-11 shrink-0 text-[#1585ff] sm:w-[74px] dark:text-blue-400'
      >
        <g fill='currentColor'>
          <rect x='16' y='28' width='20' height='26' rx='5' opacity='.26' />
          <rect x='40' y='16' width='20' height='38' rx='5' opacity='.52' />
          <rect x='64' y='36' width='20' height='18' rx='5' opacity='.26' />
        </g>
        <path
          d='M50 2v6M37 7l4 4M63 7l-4 4'
          stroke='currentColor'
          strokeLinecap='round'
          strokeWidth='2'
        />
      </svg>
      <p className='text-muted-foreground text-xs leading-5'>
        {filtered
          ? t('No rankings match your filters')
          : t('Models will be ranked by spending once charges are recorded.')}
      </p>
    </div>
  )
}
