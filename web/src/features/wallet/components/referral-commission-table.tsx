import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toIntlLocale } from '@/i18n/languages'
import { formatQuota } from '@/lib/format'

import { getReferralCommissions, type ReferralCommission } from '../api'

export function ReferralCommissionTable() {
  const { t, i18n } = useTranslation()
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState<ReferralCommission[]>([])
  const [total, setTotal] = useState(0)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    getReferralCommissions(page)
      .then((response) => {
        if (!active) return
        if (!response.success) throw new Error(response.message)
        setRows(response.data.items ?? [])
        setTotal(response.data.total)
        setStatus('ready')
      })
      .catch(() => {
        if (active) setStatus('error')
      })
    return () => {
      active = false
    }
  }, [page, retry])

  const changePage = (next: number) => {
    setStatus('loading')
    setPage(next)
  }
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  return (
    <section className='space-y-3'>
      <h2 className='text-foreground text-lg font-semibold'>
        {t('Referral commission history')}
      </h2>
      <div className='referral-commission-table-surface overflow-x-auto rounded-t-md border-b'>
        <Table
          withContainer={false}
          className='[&_td]:px-4 [&_td]:font-normal [&_th]:px-4'
        >
          <TableHeader>
            <TableRow>
              {[
                t('Time'),
                t('Referred user ID'),
                t('Top-up quota'),
                t('Commission rate'),
                t('Commission'),
              ].map((label) => (
                <TableHead
                  key={label}
                  className='text-muted-foreground font-normal whitespace-nowrap last:text-right'
                >
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className='[&>tr]:h-12'>
            {status !== 'ready' || rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className='text-muted-foreground text-center'
                >
                  {status === 'loading' && t('Loading...')}
                  {status === 'error' && (
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => {
                        setStatus('loading')
                        setRetry((n) => n + 1)
                      }}
                    >
                      {t('Retry')}
                    </Button>
                  )}
                  {status === 'ready' && t('No commission records yet')}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className='whitespace-nowrap'>
                    {new Date(row.create_time * 1000).toLocaleString(locale)}
                  </TableCell>
                  <TableCell>#{row.invitee_id}</TableCell>
                  <TableCell>{formatQuota(row.base_quota)}</TableCell>
                  <TableCell>{row.percent}%</TableCell>
                  <TableCell className='text-right font-semibold! text-green-700 dark:text-green-400'>
                    {row.reward_quota > 0 && '+'}
                    {formatQuota(row.reward_quota)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {total > 20 && (
        <div className='flex items-center justify-end gap-2'>
          <Button
            variant='outline'
            size='sm'
            disabled={page <= 1 || status === 'loading'}
            onClick={() => changePage(page - 1)}
          >
            {t('Previous')}
          </Button>
          <span className='text-muted-foreground text-xs'>
            {page} / {Math.ceil(total / 20)}
          </span>
          <Button
            variant='outline'
            size='sm'
            disabled={page * 20 >= total || status === 'loading'}
            onClick={() => changePage(page + 1)}
          >
            {t('Next')}
          </Button>
        </div>
      )}
    </section>
  )
}
