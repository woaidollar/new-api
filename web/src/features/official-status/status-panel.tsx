import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { toIntlLocale } from '@/i18n/languages'

import { useOfficialStatus, type OfficialProvider } from './api'

const statusLabels: Record<string, string> = {
  operational: 'Operational',
  degraded_performance: 'Degraded performance',
  partial_outage: 'Partial outage',
  major_outage: 'Major outage',
  under_maintenance: 'Under maintenance',
  unknown: 'No observation',
  investigating: 'Investigating',
  identified: 'Identified',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
  postmortem: 'Postmortem',
}

function StatusHistory(props: {
  provider: OfficialProvider
  componentId: string
  compact?: boolean
  english?: boolean
}) {
  const { t } = useTranslation()
  const days = props.compact ? 30 : 90
  const now = new Date()
  const history = new Map(
    (props.provider.history ?? []).map((day) => [day.date, day])
  )
  return (
    <div className='official-history-wrap'>
      <div
        className={`official-history${props.compact ? ' official-history-compact' : ''}`}
        role='list'
        aria-label={
          props.english
            ? 'Daily observations (UTC)'
            : t('Daily observations (UTC)')
        }
      >
        {Array.from({ length: days }, (_, index) => {
          const date = new Date(
            Date.UTC(
              now.getUTCFullYear(),
              now.getUTCMonth(),
              now.getUTCDate() - days + 1 + index
            )
          )
            .toISOString()
            .slice(0, 10)
          const day = history.get(date)
          const status = day?.states[props.componentId] ?? 'unknown'
          return (
            <span
              role='listitem'
              key={date}
              data-status={status}
              aria-label={`${date}: ${props.english ? (statusLabels[status] ?? 'No observation') : t(statusLabels[status] ?? 'No observation')}`}
              title={`${date} UTC · ${props.english ? (statusLabels[status] ?? 'No observation') : t(statusLabels[status] ?? 'No observation')} · ${props.english ? (day?.samples ?? 0) : t('{{count}} samples', { count: day?.samples ?? 0 })} ${props.english ? 'samples' : ''}`}
            />
          )
        })}
      </div>
      {!props.compact && (
        <div className='official-history-labels'>
          <span>{props.english ? '90 days ago' : t('90 days ago')}</span>
          <span>{props.english ? 'Today' : t('Today')}</span>
        </div>
      )}
    </div>
  )
}

function componentStatus(provider: OfficialProvider, status: string) {
  return provider.available ? status : 'unknown'
}

function ProviderStatus(props: {
  provider: OfficialProvider
  english?: boolean
}) {
  const { t } = useTranslation()
  const components =
    props.provider.components?.filter((item) => !item.group) ?? []
  const rows = components.length
    ? components
    : [
        {
          id: 'overall',
          name: props.provider.name,
          status: props.provider.status,
        },
      ]

  return (
    <div className='official-provider-content'>
      <h2 className='official-service-title'>
        {props.english ? 'Service status' : t('Service status')}
      </h2>
      <div className='official-service-list'>
        {rows.map((component) => {
          const status = componentStatus(props.provider, component.status)
          return (
            <article className='official-service-card' key={component.id}>
              <div className='official-service-heading'>
                <h3>{component.name}</h3>
                <span className='official-status-pill' data-status={status}>
                  {props.english
                    ? (statusLabels[status] ?? 'No observation')
                    : t(statusLabels[status] ?? 'No observation')}
                </span>
              </div>
              <StatusHistory
                provider={props.provider}
                componentId={component.id}
                english={props.english}
              />
            </article>
          )
        })}
      </div>

      <section
        className='official-events'
        aria-labelledby='official-events-title'
      >
        <h2 id='official-events-title'>
          {props.english ? 'Recent incidents' : t('Recent incidents')}
        </h2>
        {props.provider.incidents?.length ? (
          <ul>
            {props.provider.incidents.map((incident) => (
              <li
                key={incident.id ?? `${incident.name}-${incident.updated_at}`}
              >
                <a
                  href={props.provider.url}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  <span>{incident.name}</span>
                  <span>
                    {props.english
                      ? (statusLabels[incident.status] ?? incident.status)
                      : t(statusLabels[incident.status] ?? incident.status)}
                  </span>
                  <time dateTime={incident.updated_at}>
                    {incident.updated_at}
                  </time>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p>
            {props.english ? 'No active incidents' : t('No active incidents')}
          </p>
        )}
      </section>
    </div>
  )
}

export function OfficialStatusPanel(props: { compact?: boolean }) {
  const { t, i18n } = useTranslation()
  const query = useOfficialStatus()
  const providers = query.data ?? []
  const [selectedProvider, setSelectedProvider] = useState('claude')
  const activeProviderId = providers.some(
    (item) => item.id === selectedProvider
  )
    ? selectedProvider
    : (providers[0]?.id ?? selectedProvider)
  const provider = providers.find((item) => item.id === activeProviderId)
  const status = provider?.available ? provider.status : 'unknown'
  const english = !props.compact
  let refreshLabel = t('Refresh')
  if (english) refreshLabel = 'Refresh'
  if (query.isFetching) {
    refreshLabel = english ? 'Refreshing...' : t('Refreshing...')
  }
  let summaryLabel = t(statusLabels[status] ?? 'No observation')
  if (status === 'operational') {
    summaryLabel = english
      ? 'All systems operational'
      : t('All systems operational')
  } else if (english) {
    summaryLabel = statusLabels[status] ?? 'No observation'
  }
  const checkedAt = provider?.checked_at
    ? new Date(provider.checked_at).toLocaleString(
        toIntlLocale(i18n.resolvedLanguage || i18n.language)
      )
    : '—'
  if (props.compact) {
    if (query.isPending) {
      return <p className='official-home-message'>{t('Loading...')}</p>
    }
    if (query.isError || providers.length === 0) {
      return (
        <p className='official-home-message'>
          {t('Unable to fetch official status. Try again later.')}
        </p>
      )
    }
    return (
      <div className='official-home-status'>
        {(() => {
          // Keep every monitored service visible even when an upstream refresh
          // fails or stops returning the expected component.
          const rows = [
            {
              providerId: 'openai',
              name: 'OpenAI API',
              componentId: '01JMXBRMFE6N2NNT7DG6XZQ6PW',
              match: /^(api|apis|openai api|chat completions)$/i,
            },
            {
              providerId: 'openai',
              name: 'ChatGPT',
              componentId: '01JMXBNJXGV1T5GT2M9XA83XNG',
              match: /^(chatgpt|conversations)$/i,
            },
            {
              providerId: 'claude',
              name: 'Claude API',
              componentId: 'k8w3r06qmzrp',
              match: /claude api|api\.anthropic\.com|^api$/i,
            },
          ].map((service) => {
            const provider = providers.find(
              (item) => item.id === service.providerId
            ) ?? {
              id: service.providerId,
              name: service.name,
              url: '',
              status: 'unknown',
              available: false,
              checked_at: '',
              updated_at: '',
              components: null,
              incidents: null,
              history: null,
            }
            const components =
              provider.components?.filter((component) => !component.group) ?? []
            const component =
              components.find((item) => item.id === service.componentId) ??
              components.find((item) => service.match.test(item.name))
            return {
              provider,
              name: service.name,
              component: component ?? {
                id: service.componentId,
                name: service.name,
                status: 'unknown',
              },
            }
          })
          const statusOrder = [
            'operational',
            'under_maintenance',
            'degraded_performance',
            'partial_outage',
            'major_outage',
            'unknown',
          ]
          const currentStatus = rows
            .map((row) => componentStatus(row.provider, row.component.status))
            .sort(
              (left, right) =>
                statusOrder.indexOf(right) - statusOrder.indexOf(left)
            )[0]
          const updatedAt = providers
            .map((item) => item.checked_at)
            .filter(Boolean)
            .sort()
            .at(-1)

          return (
            <>
              <div
                className='official-home-summary'
                data-status={currentStatus ?? 'unknown'}
              >
                <span className='official-home-summary-dot' />
                <div>
                  <small>{t('Current status')}</small>
                  <strong>
                    {t(
                      currentStatus === 'operational'
                        ? 'All systems operational'
                        : (statusLabels[currentStatus ?? 'unknown'] ??
                            'No observation')
                    )}
                  </strong>
                </div>
                <div className='official-home-updated'>
                  <small>{t('Updated')}</small>
                  <time>
                    {updatedAt
                      ? new Date(updatedAt).toLocaleString(
                          toIntlLocale(i18n.resolvedLanguage || i18n.language)
                        )
                      : '—'}
                  </time>
                </div>
              </div>
              <div className='official-home-services'>
                {rows.map((row) => {
                  const rowStatus = componentStatus(
                    row.provider,
                    row.component.status
                  )
                  return (
                    <div
                      className='official-home-service'
                      key={`${row.provider.id}-${row.component.id}`}
                    >
                      <div className='official-home-provider-heading'>
                        <span
                          className='official-home-service-dot'
                          data-status={rowStatus}
                        />
                        <span className='official-home-service-name'>
                          {t(row.name)}
                        </span>
                        <span
                          className='official-home-status-label'
                          data-status={rowStatus}
                        >
                          {t(statusLabels[rowStatus] ?? 'No observation')}
                        </span>
                      </div>
                      <StatusHistory
                        provider={row.provider}
                        componentId={row.component.id}
                        compact
                      />
                      {row.name === 'Claude API' && (
                        <small className='official-home-service-source'>
                          {t('Data from official status page')}
                        </small>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          )
        })()}
      </div>
    )
  }

  return (
    <main className='official-status-page'>
      <header className='official-status-header'>
        <div>
          <h1>{english ? 'Official status' : t('Official status')}</h1>
          <p>
            {english
              ? 'Real-time operational status of Claude and OpenAI official services'
              : t(
                  'Real-time operational status of Claude and OpenAI official services'
                )}
          </p>
          <div
            className='official-provider-tabs'
            role='tablist'
            aria-label={english ? 'Providers' : t('Providers')}
          >
            {['claude', 'openai'].map((id) => {
              const item = providers.find((candidate) => candidate.id === id)
              return (
                <Button
                  key={id}
                  variant='outline'
                  className='official-provider-tab'
                  role='tab'
                  aria-selected={activeProviderId === id}
                  data-active={activeProviderId === id}
                  onClick={() => setSelectedProvider(id)}
                >
                  {item?.name ?? (id === 'claude' ? 'Claude' : 'OpenAI')}
                </Button>
              )
            })}
          </div>
        </div>
        <Button
          variant='outline'
          className='official-refresh-button'
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {refreshLabel}
        </Button>
      </header>

      {query.isError && (
        <p className='official-error' role='alert'>
          {english
            ? 'Unable to fetch official status. Try again later.'
            : t('Unable to fetch official status. Try again later.')}
        </p>
      )}
      {query.isPending && (
        <p className='official-loading'>
          {english ? 'Loading...' : t('Loading...')}
        </p>
      )}
      {provider && !query.isPending && (
        <>
          <div className='official-current-summary' data-status={status}>
            <strong>{summaryLabel}</strong>
            <a href={provider.url} target='_blank' rel='noopener noreferrer'>
              {english ? 'View status page' : t('View status page')} ↗
            </a>
            <span>
              {english ? 'Updated' : t('Updated')}{' '}
              {english && provider.checked_at
                ? new Date(provider.checked_at).toLocaleString('en-US')
                : checkedAt}
            </span>
          </div>
          <ProviderStatus provider={provider} english={english} />
        </>
      )}
      <p className='official-data-note'>
        {english
          ? 'History is recorded from the day monitoring begins. Earlier dates without local samples are shown in gray.'
          : t(
              'History is recorded from the day monitoring begins. Earlier dates without local samples are shown in gray.'
            )}
      </p>
    </main>
  )
}
