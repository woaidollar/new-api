import { Link } from '@tanstack/react-router'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Waypoints,
  type LucideIcon,
  Search,
  User,
  Zap,
} from 'lucide-react'
import { type ReactNode, useId, useMemo, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { sortModels } from '@/features/pricing/lib/filters'
import { getMarketplaceDiscountInZhe } from '@/features/pricing/lib/marketplace-prices'
import { useStatus } from '@/hooks/use-status'
import { useSystemConfig } from '@/hooks/use-system-config'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'
import { getLobeIcon } from '@/lib/lobe-icon'

import { getFeaturedProviders } from '../lib/showcase'
import { HomeUsageDemo } from './home-usage-demo'

import '../home-showcase.css'

const providerIcons = [
  'OpenAI',
  'Anthropic',
  'Gemini.Color',
  'DeepSeek.Color',
  'Meta.Color',
]

function FeatureCard(props: {
  icon: LucideIcon
  title: string
  description: string
  href: string
  children: ReactNode
  wide?: boolean
}) {
  const { t } = useTranslation()
  const Icon = props.icon
  return (
    <article className={props.wide ? 'feature-wide' : undefined}>
      {props.children}
      <div className='feature-copy'>
        <Icon size={48} aria-hidden />
        <h3>{props.title}</h3>
        <p>{props.description}</p>
      </div>
      <div className='feature-action'>
        <a href={props.href} aria-label={`${t('Learn more')} · ${props.title}`}>
          {t('Learn more')} <ArrowRight size={16} aria-hidden />
        </a>
      </div>
    </article>
  )
}

function ProviderDiagram() {
  const { logo } = useSystemConfig()
  const beam = useId()
  // Node centres in the 500 × 300 illustration, with 56px between providers.
  const paths = providerIcons
    .map((_, index) => {
      const y = 38 + index * 56
      return `M436 ${y} Q333 ${y} 230 150`
    })
    .join(' ')
  return (
    <div className='feature-art sample-route' aria-hidden='true'>
      <svg
        viewBox='0 0 500 300'
        preserveAspectRatio='none'
        fill='none'
        strokeWidth={2}
      >
        <defs>
          <linearGradient
            id={beam}
            gradientUnits='userSpaceOnUse'
            x1='50'
            x2='0'
          >
            <stop stopColor='#ffaa40' stopOpacity={0} />
            <stop stopColor='#ffaa40' />
            <stop offset='32.5%' stopColor='#9c40ff' />
            <stop offset='100%' stopColor='#9c40ff' stopOpacity={0} />
            <animateTransform
              attributeName='gradientTransform'
              type='translate'
              values='0 0;500 0'
              dur='3s'
              repeatCount='indefinite'
              calcMode='spline'
              keyTimes='0;1'
              keySplines='0.16 1 0.3 1'
            />
          </linearGradient>
        </defs>
        <path d={`M24 150H230 ${paths}`} stroke='gray' strokeOpacity={0.2} />
        <path
          className='route-beam'
          d={`M24 150H230 ${paths}`}
          stroke={`url(#${beam})`}
        />
      </svg>
      <span>
        <User size={20} />
      </span>
      <span className='route-hub'>
        <img src={logo || '/paxapi-x.svg'} alt='' width={36} height={36} />
      </span>
      <div className='route-providers'>
        {providerIcons.map((icon) => (
          <span key={icon}>{getLobeIcon(icon, 20)}</span>
        ))}
      </div>
    </div>
  )
}

function Capabilities() {
  const { t } = useTranslation()
  const { status } = useStatus()
  const pricing = usePricingData()
  const models = useMemo(
    () => sortModels(pricing.models, 'recommended', pricing.modelOrder)
      .filter((model) => model.enable_groups?.length > 0)
      .map((model) => model.model_name),
    [pricing.models, pricing.modelOrder]
  )
  const [selected, setSelected] = useState('')
  const [query, setQuery] = useState('')
  const matches = selected
    ? models.slice(0, 4)
    : models.filter((model) =>
        model.includes(query.trim().toLowerCase())
      ).slice(0, 4)
  const docs =
    typeof status?.docs_link === 'string' &&
    /^(https?:\/\/|\/)/i.test(status.docs_link)
      ? status.docs_link
      : '/docs/'
  return (
    <section className='showcase-block'>
      <div className='showcase-label'>{t('Platform capabilities')}</div>
      <div className='showcase-heading'>
        <h2>
          {t('Connect once.')}
          <br />
          {t('Switch models freely.')}
        </h2>
        <a className='showcase-link' href={docs}>
          {t('Integration guide')}
          <ArrowUpRight size={16} />
        </a>
      </div>
      <div className='showcase-features'>
        <FeatureCard
          icon={Zap}
          title={t('Unified API access')}
          description={t(
            'Keep your OpenAI SDK. Just update the base URL and API key.'
          )}
          href={docs}
        >
          <div className='feature-art sample-request'>
            <strong>{t('One API for every model')}</strong>
            <p>{t('Use one OpenAI-compatible endpoint across providers.')}</p>
            <span>{t('API Endpoints')}</span>
            <input
              disabled
              placeholder='https://api.example.com/v1'
              aria-label={t('API Endpoints')}
            />
            {selected && <small>{selected}</small>}
          </div>
        </FeatureCard>
        <FeatureCard
          wide
          icon={Search}
          title={t('Model selection')}
          description={t(
            'Change the model name to compare responses with the same code.'
          )}
          href='/pricing'
        >
          <div className='feature-art sample-models'>
            <input
              aria-label={t('Search models')}
              placeholder={t('Search models...')}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setSelected('')
              }}
            />
            {matches.length === 0 && (
              <p role='status'>{t('No models available')}</p>
            )}
            {matches.map((model) => (
              <button
                key={model}
                type='button'
                aria-pressed={selected === model}
                onClick={() => {
                  setSelected(model)
                  setQuery(model)
                }}
              >
                {model}
              </button>
            ))}
          </div>
        </FeatureCard>
        <FeatureCard
          wide
          icon={Waypoints}
          title={t('Multi-provider routing')}
          description={t(
            'Route requests to different providers through a single gateway.'
          )}
          href='#home-models'
        >
          <ProviderDiagram />
        </FeatureCard>
        <FeatureCard
          icon={Activity}
          title={t('Usage analysis')}
          description={t('Track requests and spending by time and model.')}
          href='#home-analytics'
        >
          <DayPicker
            className='feature-art sample-calendar'
            showOutsideDays
            components={{
              Chevron: ({ orientation }) =>
                orientation === 'left' ? (
                  <ChevronLeft size={16} />
                ) : (
                  <ChevronRight size={16} />
                ),
            }}
          />
        </FeatureCard>
      </div>
    </section>
  )
}

function ProviderPrices() {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const pricing = usePricingData()
  const providers = useMemo(
    () =>
      getFeaturedProviders(
        pricing.models,
        pricing.groupRatio,
        pricing.modelOrder?.recommended
      ),
    [pricing.models, pricing.groupRatio, pricing.modelOrder?.recommended]
  )
  return (
    <section
      className='showcase-block'
      id='home-models'
      aria-label={t('Models and pricing')}
    >
      <div className='showcase-label'>{t('Models and pricing')}</div>
      <div className='showcase-heading'>
        <div>
          <h2>{t('Compare models and prices.')}</h2>
          <p>
            {t('Compare available models and group discounts by provider.')}
          </p>
        </div>
        <Link className='showcase-link' to='/pricing'>
          {t('View all models')} <ArrowRight size={16} />
        </Link>
      </div>
      {pricing.isLoading && <p role='status'>{t('Loading...')}</p>}
      {pricing.error && (
        <div role='alert'>
          {t('Unable to load model prices.')}{' '}
          <Button variant='outline' onClick={() => void pricing.refetch()}>
            {t('Retry')}
          </Button>
        </div>
      )}
      {!pricing.isLoading && !pricing.error && providers.length === 0 && (
        <p>{t('No models available')}</p>
      )}
      {providers.length > 0 && (
        <>
          <div className='showcase-providers'>
            {providers.map((provider) => {
              const rate = getMarketplaceDiscountInZhe(
                provider.ratio,
                pricing.priceRate,
                pricing.benchmarkUsdExchangeRate
              )
              return (
                <article key={provider.name}>
                  <h3>
                    {provider.icon && (
                      <span>{getLobeIcon(provider.icon, 21)}</span>
                    )}
                    {provider.name}
                  </h3>
                  <div className='showcase-rate'>
                    {t('As low as')}{' '}
                    <strong>
                      {t('{{discount}}折', {
                        discount: formatNumber(
                          Math.round(rate * 10) / 10,
                          locale
                        ),
                        percent: formatNumber(Math.round(rate * 10), locale),
                      })}
                    </strong>
                  </div>
                  {provider.models.map((model) => (
                    <Link
                      key={model.model_name}
                      to='/pricing/$modelId'
                      params={{ modelId: model.model_name }}
                    >
                      {model.model_name}
                    </Link>
                  ))}
                  {provider.remaining > 0 && (
                    <p>{t('{{count}} more', { count: provider.remaining })}</p>
                  )}
                </article>
              )
            })}
          </div>
          <p className='showcase-footnote'>
            {t(
              'Rates reflect the lowest available group multiplier for general models after currency conversion. See the model marketplace for details.'
            )}
          </p>
        </>
      )}
    </section>
  )
}

export function HomeShowcase() {
  return (
    <div className='gateway-container gateway-showcase'>
      <Capabilities />
      <HomeUsageDemo />
      <ProviderPrices />
    </div>
  )
}
