import { Mail, Send } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useSystemConfig } from '@/hooks/use-system-config'

export function GatewayContact() {
  const { t } = useTranslation()
  const { systemName } = useSystemConfig()
  return (
    <section id='contact' className='gateway-support'>
      <div className='gateway-container gateway-support-grid'>
        <div>
          <p className='gateway-eyebrow'>{t('Contact and support')}</p>
          <h2>{t('Contact the {{name}} team', { name: systemName })}</h2>
          <h3>{t('Product support and partnerships')}</h3>
          <p className='gateway-support-description'>
            {t(
              'Need help with your account or API? Contact us via Telegram. For partnerships, email us with a brief introduction to your project.'
            )}
          </p>
        </div>
        <div className='gateway-support-cards'>
          <a href='#' className='gateway-support-card'>
            <span className='gateway-support-icon'>
              <Mail aria-hidden='true' />
            </span>
            <div>
              <small>{t('Email')}</small>
              <strong>{t('To be configured')}</strong>
            </div>
          </a>
          <a href='#' className='gateway-support-card'>
            <span className='gateway-support-icon'>
              <Send aria-hidden='true' />
            </span>
            <div>
              <small>Telegram</small>
              <strong>{t('To be configured')}</strong>
            </div>
            <span className='gateway-support-open'>{t('Open')} →</span>
          </a>
        </div>
      </div>
    </section>
  )
}
