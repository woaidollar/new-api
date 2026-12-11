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
import { useTranslation } from 'react-i18next'

import {
  StaticDataTable,
  type StaticDataTableColumn,
} from '@/components/data-table'
import { LoadingState } from '@/components/loading-state'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'

import {
  ARENA_LEADERBOARD_URL,
  ARENA_SOURCE_URL,
  useArenaRanking,
  type ArenaModel,
} from './api'

export function ArenaRankingCard() {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const query = useArenaRanking()
  const models = (query.data?.models ?? []).slice(0, 5)
  const hasData = models.length > 0
  const stale = hasData && (query.isError || query.data?.stale)
  const columns: StaticDataTableColumn<ArenaModel>[] = [
    {
      id: 'model',
      header: t('Model'),
      className: 'arena-model-column',
      cell: (model) => (
        <span className='arena-model-name'>{model.model_name}</span>
      ),
    },
    {
      id: 'arena',
      header: 'Arena',
      className: 'arena-score-column',
      cell: (model) => (
        <span>{formatNumber(Math.round(model.rating * 10) / 10, locale)}</span>
      ),
    },
    {
      id: 'community',
      header: t('Community rating'),
      className: 'arena-community-column',
      cell: () => (
        <span
          className='arena-community-score'
          aria-label={t('No community ratings yet')}
          title={t('No community ratings yet')}
        >
          <span aria-hidden='true' className='arena-star'>
            ★
          </span>{' '}
          —
        </span>
      ),
    },
    {
      id: 'ratings',
      header: t('Ratings'),
      className: 'arena-count-column',
      cell: () => <span aria-label={t('No community ratings yet')}>—</span>,
    },
  ]
  let emptyContent = (
    <span role='status'>{t('Arena rankings are not available yet.')}</span>
  )
  if (query.isPending) {
    emptyContent = <LoadingState inline size='sm' message={t('Loading...')} />
  }
  if (query.isError) {
    emptyContent = (
      <span role='status'>{t('Unable to update Arena rankings.')}</span>
    )
  }

  return (
    <article className='gateway-insight gateway-insight-live gateway-arena-insight'>
      <div className='gateway-insight-head'>
        <h3>{t('Model reputation monitor')}</h3>
        <span className='gateway-live-badge'>
          <i />
          {t('Public')}
        </span>
      </div>
      <p>
        {t(
          'Top models across all providers by Arena score. Community ratings are not available yet.'
        )}
      </p>
      <div className='arena-ranking-panel'>
        <div className='arena-ranking-heading'>
          <span>{t('Arena leaderboard · TOP 5')}</span>
          <div
            className='arena-ranking-updated'
            data-state={stale ? 'stale' : 'ready'}
          >
            <span>{t('Updated')}</span>
            <span>
              <i aria-hidden='true' data-available={hasData && !stale} />
              <time dateTime={query.data?.published_at || undefined}>
                {query.data?.published_at?.replaceAll('-', '/') || '—'}
              </time>
            </span>
          </div>
        </div>
        <StaticDataTable
          className='arena-ranking-table'
          tableClassName='arena-score-table'
          tableProps={{ 'aria-label': t('Arena leaderboard · TOP 5') }}
          data={models}
          columns={columns}
          getRowKey={(model) => model.model_name}
          emptyContent={emptyContent}
        />
      </div>
      {stale && (
        <p className='arena-ranking-warning' role='status'>
          {t('Update delayed. Showing the last successful snapshot.')}
        </p>
      )}
      <small className='gateway-insight-source'>
        <a href={ARENA_SOURCE_URL} target='_blank' rel='noreferrer'>
          {t('Online data: Arena / LMArena')}
        </a>
        {' · '}
        <a
          href='https://creativecommons.org/licenses/by/4.0/'
          target='_blank'
          rel='noreferrer'
        >
          CC BY 4.0
        </a>
      </small>
      <a
        href={ARENA_LEADERBOARD_URL}
        target='_blank'
        rel='noreferrer'
        className='gateway-insight-link'
      >
        {t('View Arena leaderboard')} →
      </a>
    </article>
  )
}
