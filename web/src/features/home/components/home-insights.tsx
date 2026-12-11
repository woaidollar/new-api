import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { ArenaRankingCard } from '@/features/arena-ranking/ranking-card'

import { OfficialStatusPanel } from '../../official-status/status-panel'
import { PersonalUsageCard } from './personal-usage-card'

export function HomeInsights(props: { isAuthenticated: boolean }) {
  const { t } = useTranslation()
  return (
    <section className='gateway-section gateway-insights'>
      <div className='gateway-container'>
        <p className='gateway-eyebrow'>{t('Usage and insights')}</p>
        <div className='gateway-section-heading'>
          <h2>{t('Model performance, official status, and usage details.')}</h2>
        </div>
        <div className='gateway-insight-grid'>
          <ArenaRankingCard />
          <article className='gateway-insight gateway-insight-live gateway-official-insight'>
            <div className='gateway-insight-head'>
              <h3>{t('Official service status')}</h3>
              <span className='gateway-live-badge'>
                <i />
                {t('Public')}
              </span>
            </div>
            <p>
              {t(
                'OpenAI and Claude official service health and daily observations.'
              )}
            </p>
            <OfficialStatusPanel compact />
            <small className='gateway-insight-source'>
              {t('Source: official status APIs · Sampled every 15 minutes')}
            </small>
            <Link to='/status' className='gateway-insight-link'>
              {t('View official status')} →
            </Link>
          </article>
          <PersonalUsageCard isAuthenticated={props.isAuthenticated} />
        </div>
      </div>
    </section>
  )
}
