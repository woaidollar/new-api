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
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import {
  StaticDataTable,
  type StaticDataTableColumn,
} from '@/components/data-table'
import { LoadingState } from '@/components/loading-state'
import { getUserQuotaDates } from '@/features/dashboard/api'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { useGroupLabel } from '@/hooks/use-group-label'
import { toIntlLocale } from '@/i18n/languages'
import {
  formatBillingCurrencyFromUSD,
  formatQuotaWithCurrency,
} from '@/lib/currency'
import { formatCompactNumber, formatNumber } from '@/lib/format'
import { requireServerSuccess } from '@/lib/server-error-message'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { buildUsagePreview } from '../lib/usage-preview'

type UsageRow = {
  model: string
  group?: string
  requests: number
  tokens: number
  amount: number
}

export function PersonalUsageCard(props: { isAuthenticated: boolean }) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const groupLabel = useGroupLabel()
  const userID = useAuthStore((state) => state.auth.user?.id)
  // Currency changes must rerender this card as well as the pricing catalog.
  useSystemConfigStore((state) => state.config.currency)
  const query = useQuery({
    queryKey: ['home-personal-usage', userID],
    queryFn: async () => {
      const end = Math.floor(Date.now() / 1000)
      return requireServerSuccess(
        await getUserQuotaDates({
          start_timestamp: end - 3 * 24 * 60 * 60,
          end_timestamp: end,
        })
      )
    },
    enabled: props.isAuthenticated,
    staleTime: 60_000,
    refetchInterval: 60_000,
    meta: { errorToast: false },
  })
  const showPreview =
    !props.isAuthenticated ||
    (query.isSuccess && !query.isError && (query.data?.data?.length ?? 0) === 0)
  const pricing = usePricingData(showPreview, false)
  const preview = useMemo(
    () => buildUsagePreview(pricing.models, pricing.groupRatio),
    [pricing.models, pricing.groupRatio]
  )
  const actual = new Map<string, UsageRow>()
  for (const item of query.data?.data ?? []) {
    const name = item.model_name || t('Other')
    const row = actual.get(name) || {
      model: name,
      requests: 0,
      tokens: 0,
      amount: 0,
    }
    row.requests += item.count ?? 0
    row.tokens += item.token_used ?? 0
    row.amount += item.quota ?? 0
    actual.set(name, row)
  }
  const allRows = !showPreview
    ? [...actual.values()].sort((a, b) => b.amount - a.amount)
    : preview.rows.map((row) => ({ ...row, amount: row.costUSD }))
  const rows = allRows.slice(0, 3)
  const totals = allRows.reduce(
    (sum, row) => ({
      requests: sum.requests + row.requests,
      tokens: sum.tokens + row.tokens,
      amount: sum.amount + row.amount,
    }),
    { requests: 0, tokens: 0, amount: 0 }
  )
  const formatAmount = (amount: number) => {
    const options = {
      digitsLarge: 4,
      digitsSmall: 4,
      abbreviate: false,
      locale,
    }
    return !showPreview
      ? formatQuotaWithCurrency(amount, options)
      : formatBillingCurrencyFromUSD(amount, options)
  }
  const columns: StaticDataTableColumn<UsageRow>[] = [
    {
      id: 'model',
      header: t('Model'),
      className: 'usage-model-column',
      cell: (row) => (
        <span
          className='usage-model-name'
          title={
            row.group ? `${row.model} · ${groupLabel(row.group)}` : row.model
          }
        >
          {row.model}
        </span>
      ),
    },
    {
      id: 'requests',
      header: t('Request'),
      className: 'usage-requests-column',
      cell: (row) => <span>{formatNumber(row.requests, locale)}</span>,
    },
    {
      id: 'tokens',
      header: 'Token',
      className: 'usage-tokens-column',
      cell: (row) => <span>{formatCompactNumber(row.tokens, 'en-US')}</span>,
    },
    {
      id: 'amount',
      header: showPreview ? t('Estimated cost') : t('Actual'),
      className: 'usage-cost-column',
      cell: (row) => <span>{formatAmount(row.amount)}</span>,
    },
  ]
  const pending =
    (props.isAuthenticated && query.isPending) ||
    (showPreview && pricing.isLoading)
  const error =
    (props.isAuthenticated && query.isError) ||
    (showPreview && Boolean(pricing.error))
  let content
  if (pending) {
    content = (
      <div className='home-usage-login'>
        <LoadingState inline size='sm' message={t('Loading...')} />
      </div>
    )
  } else if (error) {
    content = (
      <div className='home-usage-login' role='status'>
        {t('Unable to load usage data.')}
      </div>
    )
  } else if (showPreview && rows.length === 0) {
    content = (
      <div className='home-usage-login' role='status'>
        {t('No models with calculable prices are available for this preview.')}
      </div>
    )
  } else {
    content = (
      <div className='home-usage-panel'>
        <div className='home-usage-grid'>
          <div>
            <small>{t('Requests')}</small>
            <strong>{formatNumber(totals.requests, locale)}</strong>
          </div>
          <div>
            <small>{t('Token usage')}</small>
            <strong>{formatCompactNumber(totals.tokens, 'en-US')}</strong>
          </div>
          <div>
            <small>
              {showPreview ? t('Estimated cost') : t('Actual cost')}
            </small>
            <strong>{formatAmount(totals.amount)}</strong>
          </div>
          <div>
            <small>{t('Success rate')}</small>
            <strong className={showPreview ? 'home-success-rate' : undefined}>
              {showPreview ? '100%' : '—'}
            </strong>
          </div>
        </div>
        <StaticDataTable
          className='home-usage-detail-table'
          tableClassName='home-usage-detail'
          tableProps={{ 'aria-label': t('Usage and cost details') }}
          data={rows}
          columns={columns}
          getRowKey={(row) => row.model}
          emptyContent={t('No usage data yet.')}
        />
      </div>
    )
  }
  let description = t(
    'Sign in to view your requests, token usage, costs, and model distribution.'
  )
  if (props.isAuthenticated) {
    description = showPreview
      ? t('No usage data yet.')
      : t('Your account activity over the past {{count}} days.', { count: 3 })
  }
  return (
    <article className='gateway-insight gateway-insight-live gateway-usage-insight'>
      <div className='gateway-insight-head'>
        <h3>{t('Usage and cost details')}</h3>
        {showPreview && (
          <span className='gateway-live-badge'>
            <i />
            {props.isAuthenticated ? t('Example') : t('Sign in to view')}
          </span>
        )}
      </div>
      <p>{description}</p>
      {content}
      <small className='gateway-insight-source'>
        {!showPreview
          ? t('Private account data · Last 3 days')
          : t(
              'Simulated usage calculated at current site prices; not actual account charges.'
            )}
      </small>
      <Link
        to={props.isAuthenticated ? '/usage-logs' : '/sign-in'}
        className='gateway-insight-link'
      >
        {props.isAuthenticated
          ? t('View usage logs')
          : t('Sign in to view usage')}{' '}
        →
      </Link>
    </article>
  )
}
