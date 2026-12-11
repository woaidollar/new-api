import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import {
  ModelPriceCell,
  type ModelPriceCellOptions,
} from '@/features/pricing/components/model-price-cell'
import type { PricingModel } from '@/features/pricing/types'
import { useGroupLabel } from '@/hooks/use-group-label'
import { toIntlLocale } from '@/i18n/languages'
import { formatBillingCurrencyFromUSD } from '@/lib/currency'
import { formatNumber } from '@/lib/format'
import { getLobeIcon } from '@/lib/lobe-icon'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { buildUsagePreview } from '../lib/usage-preview'

export function GatewayQuickstartPreview(props: {
  step: number
  model?: PricingModel
  groupRatio: Record<string, number>
  options: ModelPriceCellOptions
  baseUrl: string
}) {
  const { t, i18n } = useTranslation()
  const groupLabel = useGroupLabel()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  useSystemConfigStore((state) => state.config.currency)
  const request = useMemo(
    () =>
      buildUsagePreview(
        props.step === 3 && props.model ? [props.model] : [],
        props.groupRatio,
        [{ requests: 1, tokens: 3170, inputTokens: 1210 }]
      ).rows[0],
    [props.step, props.model, props.groupRatio]
  )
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
              <strong>{groupLabel(group)}</strong>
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
            <strong>
              {props.model?.enable_groups[0]
                ? groupLabel(props.model.enable_groups[0])
                : '—'}
            </strong>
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
            <p>{t('Use directly in your terminal or IDE')}</p>
            <code>Claude Code CLI · Codex CLI</code>
          </div>
          <div>
            <strong>{t('Official desktop apps')}</strong>
            <p>
              {t(
                'Use desktop applications provided by model vendors; refer to the official version'
              )}
            </p>
            <code>Claude Code Desktop · Codex App</code>
          </div>
          <div>
            <strong>{t('Third-party desktop apps')}</strong>
            <p>{t('Use clients that support custom APIs')}</p>
            <code>Cherry Studio · {t('Compatible clients')}</code>
          </div>
          <div>
            <strong>{t('Developer integration')}</strong>
            <p>
              {t(
                'Connect your applications, services, or scripts through SDKs and APIs'
              )}
            </p>
            <a href='#' className='gateway-mini-guide'>
              {t('View the configuration tutorial')} →
            </a>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className='gateway-step-preview'>
      <div className='gateway-mini-ui'>
        <div className='gateway-mini-heading'>
          <strong>{t('Access configuration')}</strong>
          <small>{t('CC Switch or code configuration')}</small>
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
      <div className='gateway-mini-ready gateway-call-result'>
        <span className='gateway-call-check' aria-hidden='true'>
          {request ? '✓' : '—'}
        </span>
        <div className='gateway-call-summary'>
          <strong>
            {request ? t('First request succeeded') : t('Integration preview')}
          </strong>
          <small>{t('Example')}</small>
          <code>{request ? `200 OK · ${request.model}` : '—'}</code>
        </div>
        <div className='gateway-call-usage'>
          <span>
            {t('Input')}{' '}
            <code>
              {request ? formatNumber(request.inputTokens, locale) : '—'}
            </code>
          </span>
          <span>
            {t('Output')}{' '}
            <code>
              {request ? formatNumber(request.outputTokens, locale) : '—'}
            </code>
          </span>
          <strong
            className='gateway-call-cost'
            title={
              request
                ? `${t('Group')}: ${groupLabel(request.group)}`
                : undefined
            }
          >
            {request
              ? formatBillingCurrencyFromUSD(request.costUSD, {
                  digitsLarge: 5,
                  digitsSmall: 5,
                  abbreviate: false,
                })
              : '—'}
          </strong>
        </div>
      </div>
    </div>
  )
}
