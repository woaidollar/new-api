import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

/** Shared five-segment pager for tables and the model catalog. Pages are one-based. */
export function JoinedPagination(props: {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}) {
  const { t } = useTranslation()
  const totalPages = Math.max(1, props.totalPages)
  const previousDisabled = props.page <= 1
  const nextDisabled = props.page >= totalPages

  return (
    <nav aria-label={t('Page')} className='joined-pagination'>
      <Button
        variant='ghost'
        size='icon'
        aria-label={t('Go to first page')}
        disabled={previousDisabled}
        onClick={() => props.onPageChange(1)}
      >
        <ChevronsLeft strokeWidth={1.5} />
      </Button>
      <Button
        variant='ghost'
        size='icon'
        aria-label={t('Go to previous page')}
        disabled={previousDisabled}
        onClick={() => props.onPageChange(props.page - 1)}
      >
        <ChevronLeft strokeWidth={1.5} />
      </Button>
      <span
        aria-current='page'
        aria-live='polite'
        className='joined-pagination-current'
      >
        {props.page}
      </span>
      <Button
        variant='ghost'
        size='icon'
        aria-label={t('Go to next page')}
        disabled={nextDisabled}
        onClick={() => props.onPageChange(props.page + 1)}
      >
        <ChevronRight strokeWidth={1.5} />
      </Button>
      <Button
        variant='ghost'
        size='icon'
        aria-label={t('Go to last page')}
        disabled={nextDisabled}
        onClick={() => props.onPageChange(totalPages)}
      >
        <ChevronsRight strokeWidth={1.5} />
      </Button>
    </nav>
  )
}
