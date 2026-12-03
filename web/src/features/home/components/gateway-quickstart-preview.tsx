import { useTranslation } from 'react-i18next'

import {
  ModelPriceCell,
  type ModelPriceCellOptions,
} from '@/features/pricing/components/model-price-cell'
import type { PricingModel } from '@/features/pricing/types'
import { getLobeIcon } from '@/lib/lobe-icon'

export function GatewayQuickstartPreview(props: {
  step: number
  model?: PricingModel
  options: ModelPriceCellOptions
  baseUrl: string
}) {
  const { t } = useTranslation()
  if (props.step === 0) {
    return (
      <div className='gateway-step-preview'>
        <div className='gateway-mini-ui'>
          <div className='gateway-mini-heading'>
            <span>
              {props.model?.icon && getLobeIcon(props.model.icon, 20)}
            </span>
            <strong>{props.model?.model_name || t('Model')}</strong>
            <small>API</small>
          </div>
          <div className='gateway-mini-row'>
            <span>{t('Price')}</span>
            {props.model ? (
              <ModelPriceCell
                model={props.model}
                options={{
                  ...props.options,
                  selectedGroup: props.model.enable_groups[0],
                }}
                showExpression={false}
              />
            ) : (
              <span>—</span>
            )}
          </div>
        </div>
        <div className='gateway-mini-groups'>
          {props.model?.enable_groups.slice(0, 2).map((group) => (
            <div key={group}>
              <strong>{group}</strong>
              <span>{t('Available groups')}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (props.step === 1) {
    return (
      <div className='gateway-step-preview'>
        <div className='gateway-mini-ui'>
          <div className='gateway-mini-heading'>
            <strong>{t('API Keys')}</strong>
            <small>{t('Integration preview')}</small>
          </div>
          <div className='gateway-mini-row'>
            <span>{t('Group')}</span>
            <strong>{props.model?.enable_groups[0] || '—'}</strong>
          </div>
          <div className='gateway-mini-row'>
            <span>{t('Name')}</span>
            <strong>my-application</strong>
          </div>
          <div className='gateway-mini-row'>
            <code>sk-••••••••••••••••</code>
            <small>API KEY</small>
          </div>
        </div>
      </div>
    )
  }
  if (props.step === 2) {
    return (
      <div className='gateway-step-preview'>
        <div className='gateway-mini-clients'>
          <div>
            <strong>{t('Command line')}</strong>
            <p>{t('Coding')}</p>
            <code>CLI / Terminal</code>
          </div>
          <div>
            <strong>{t('Desktop applications')}</strong>
            <p>{t('Choose how you connect')}</p>
            <code>Desktop / IDE</code>
          </div>
          <div>
            <strong>{t('Playground')}</strong>
            <p>{t('Choose a model and group')}</p>
            <code>Chat / API</code>
          </div>
          <div>
            <strong>SDK / API</strong>
            <p>{t('Make your first request')}</p>
            <code>Python / Node.js</code>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className='gateway-step-preview'>
      <div className='gateway-mini-ui'>
        <div className='gateway-mini-heading'>
          <strong>{t('Integration preview')}</strong>
          <small>API</small>
        </div>
        <div className='gateway-mini-row'>
          <span>Base URL</span>
          <code>{props.baseUrl}</code>
        </div>
        <div className='gateway-mini-row'>
          <span>API Key</span>
          <code>sk-••••••••••••</code>
        </div>
        <div className='gateway-mini-row'>
          <span>Model ID</span>
          <code>{props.model?.model_name || 'MODEL_ID'}</code>
        </div>
      </div>
      <div className='gateway-mini-ready'>
        <span>→</span>
        {t('One endpoint. More possibilities.')}
      </div>
    </div>
  )
}
