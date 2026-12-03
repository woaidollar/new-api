import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { ModelCardGrid } from '@/features/pricing/components/model-card-grid'
import { ModelPriceCell } from '@/features/pricing/components/model-price-cell'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { sortModels } from '@/features/pricing/lib/filters'
import { useStatus } from '@/hooks/use-status'
import { useSystemConfig } from '@/hooks/use-system-config'
import { getLobeIcon } from '@/lib/lobe-icon'

import { GatewayBackdrop } from './gateway-backdrop'
import { GatewayQuickstartPreview } from './gateway-quickstart-preview'
import { GatewayScene, type HomeScene } from './gateway-scene'

import '../gateway-home.css'

export function GatewayHome(props: { isAuthenticated: boolean }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [scene, setScene] = useState<HomeScene>('code')
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (paused || reducedMotion) return
    const interval = window.setInterval(() => {
      if (!document.hidden) {
        setScene(
          (current) =>
            (({ code: 'image', image: 'video', video: 'code' }) as const)[
              current
            ]
        )
      }
    }, 5000)
    return () => window.clearInterval(interval)
  }, [paused, reducedMotion, scene])
  const pricing = usePricingData()
  const { status } = useStatus()
  const { systemName } = useSystemConfig()
  const models = useMemo(
    () =>
      sortModels(pricing.models, 'recommended', pricing.modelOrder).filter(
        (model) => model.enable_groups?.length > 0
      ),
    [pricing.models, pricing.modelOrder]
  )
  const featured = models.slice(0, 6)
  const supportedVendors = useMemo(() => {
    const excluded = new Set([
      '智谱',
      'zhipu',
      'zhipuai',
      '讯飞',
      '科大讯飞',
      'iflytek',
      'spark',
      'jina',
      'cloudflare',
      '零一万物',
      '01.ai',
      '01ai',
      'yi',
      '阿里巴巴',
      '阿里云',
      'alibaba',
      'aliyun',
      '百度',
      'baidu',
      '腾讯',
      'tencent',
    ])
    const alphabeticNames: Record<string, string> = {
      即梦: 'jimeng',
      字节跳动: 'zijietiaodong',
    }
    return pricing.vendors
      .filter(
        (vendor) =>
          !excluded.has(vendor.name.trim().toLowerCase()) &&
          models.some((model) => model.vendor_id === vendor.id)
      )
      .sort((a, b) =>
        (alphabeticNames[a.name.trim()] ?? a.name.trim()).localeCompare(
          alphabeticNames[b.name.trim()] ?? b.name.trim(),
          'en',
          { sensitivity: 'base' }
        )
      )
  }, [pricing.vendors, models])
  const catalogModels = useMemo(() => {
    const vendors = ['anthropic', 'google', 'meta', 'openai', 'xai']
    const byVendor = vendors.map((vendor) =>
      models
        .filter((model) => model.vendor_name?.trim().toLowerCase() === vendor)
        .slice(0, 3)
    )
    const candidates = [0, 1, 2].flatMap((index) =>
      byVendor.flatMap((vendorModels) =>
        vendorModels[index] ? [vendorModels[index]] : []
      )
    )
    // Only complete desktop rows: 12, 8, 4, or no cards.
    return candidates
      .slice(0, Math.min(12, Math.floor(candidates.length / 4) * 4))
      .sort((a, b) =>
        (a.vendor_name ?? '')
          .trim()
          .localeCompare((b.vendor_name ?? '').trim(), 'en', {
            sensitivity: 'base',
          })
      )
  }, [models])
  const ticker = useMemo(() => {
    const vendors = ['anthropic', 'google', 'openai', 'xai', 'meta', 'deepseek']
    const byVendor = vendors.map((vendor) =>
      models.filter(
        (model) => model.vendor_name?.trim().toLowerCase() === vendor
      )
    )
    // Two rounds keep every available requested vendor represented.
    return [0, 1].flatMap((index) =>
      byVendor.flatMap((vendorModels) =>
        vendorModels[index] ? [vendorModels[index]] : []
      )
    )
  }, [models])
  const tickerTrack = useRef<HTMLDivElement>(null)
  const [tickerHidden, setTickerHidden] = useState(() => window.scrollY > 20)
  useEffect(() => {
    const track = tickerTrack.current
    if (!track) return
    const observer = new ResizeObserver(() => {
      // Preserve a gentle 28px/s speed across languages and price lengths.
      track.style.setProperty(
        '--ticker-duration',
        `${track.scrollWidth / 2 / 28}s`
      )
    })
    observer.observe(track)
    return () => observer.disconnect()
  }, [ticker])
  useEffect(() => {
    // Match PublicHeader's compact-on-scroll threshold.
    const onScroll = () => setTickerHidden(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const groups = new Set(models.flatMap((model) => model.enable_groups))
  const baseUrl = `${((typeof status?.server_address === 'string' && status.server_address.trim()) || window.location.origin).replace(/\/+$/, '').replace(/\/v1$/, '')}/v1`
  const keyRoute = props.isAuthenticated ? '/keys' : '/sign-up'
  const options = {
    tokenUnit: 'M' as const,
    priceRate: pricing.priceRate,
    usdExchangeRate: pricing.usdExchangeRate,
  }
  const steps = [
    {
      title: t('Choose a model and group'),
      detail: t(
        'Compare model prices and available groups in the model catalog.'
      ),
      href: '/pricing',
      label: t('Models and pricing'),
      sub: '01 / MODEL',
    },
    {
      title: t('Create your API key'),
      detail: t('Manage your balance and create a key for your application.'),
      href: keyRoute,
      label: t('API Keys'),
      sub: '02 / API KEY',
    },
    {
      title: t('Choose how you connect'),
      detail: t(
        'Connect your tools through an SDK, CLI or compatible application.'
      ),
      href: '/pricing',
      label: t('View models'),
      sub: '03 / CONNECT',
    },
    {
      title: t('Make your first request'),
      detail: t('Set your Base URL, API key and model to start building.'),
      href: props.isAuthenticated ? '/playground' : '/sign-in',
      label: t('Playground'),
      sub: '04 / BASE URL',
    },
  ]
  return (
    <main className='gateway-home'>
      <section className='gateway-hero'>
        <GatewayBackdrop scene={scene} reducedMotion={reducedMotion} />
        <div className='gateway-container gateway-hero-grid'>
          <div className='gateway-hero-copy'>
            <p className='gateway-eyebrow'>
              {t('Multi-model access, unified management')}
            </p>
            <h1>
              {t('One gateway.')}
              <br />
              <span>{t('Connect to the world’s leading AI models.')}</span>
            </h1>
            <div className='gateway-actions'>
              <Button
                className='gateway-primary'
                render={<Link to={keyRoute} />}
              >
                {t('Get an API key')}
              </Button>
              <Button
                variant='outline'
                className='gateway-secondary'
                render={<Link to='/pricing' />}
              >
                {t('View models and pricing')}
              </Button>
            </div>
            <div className='gateway-brands'>
              {pricing.vendors
                .filter((vendor) =>
                  models.some((model) => model.vendor_id === vendor.id)
                )
                .sort((a, b) => {
                  const priority = [
                    'openai',
                    'anthropic',
                    'xai',
                    'deepseek',
                    'google',
                    'zhipu',
                    'moonshot',
                    'meta',
                  ]
                  const rank = (name: string) => {
                    const n = priority.indexOf(name.toLowerCase())
                    return n < 0 ? priority.length : n
                  }
                  return rank(a.name) - rank(b.name)
                })
                .slice(0, 7)
                .map((vendor) => (
                  <span key={vendor.id}>
                    {vendor.icon && getLobeIcon(vendor.icon, 17)}
                    {vendor.name}
                  </span>
                ))}
            </div>
            <div className='gateway-benefits'>
              <div>
                <strong>{t('Leading AI models')}</strong>
                <p>{t('Explore your available models in one place.')}</p>
              </div>
              <div>
                <strong>{t('One API, multiple models')}</strong>
                <p>{t('Connect your tools with a unified endpoint.')}</p>
              </div>
              <div>
                <strong>{t('Transparent usage and costs')}</strong>
                <p>{t('Manage keys, balance and request logs.')}</p>
              </div>
            </div>
          </div>
          <GatewayScene
            scene={scene}
            onSceneChange={setScene}
            onPause={setPaused}
            reducedMotion={reducedMotion}
            baseUrl={baseUrl}
            model={featured[0]?.model_name || 'MODEL_ID'}
          />
        </div>
        <div className='gateway-supported gateway-container'>
          <div className='gateway-supported-heading'>
            <span>{t('Leading AI models')}</span>
            <p>{t('One API, multiple models')}</p>
            <Link to='/pricing'>{t('View all models')} →</Link>
          </div>
          <div className='gateway-supported-logos'>
            {supportedVendors.map((vendor) => (
              <span key={vendor.id}>
                {vendor.icon && getLobeIcon(vendor.icon, 22)}
                {vendor.name}
              </span>
            ))}
          </div>
        </div>
        <div
          className='gateway-ticker-wrap'
          data-hidden={tickerHidden}
          aria-hidden={tickerHidden || undefined}
          inert={tickerHidden}
        >
          <div className='gateway-container gateway-ticker-caption'>
            <span>{t('Models and pricing')}</span>
            <Link to='/pricing'>{t('View all models')} →</Link>
          </div>
          {ticker.length > 0 && (
            <div
              className='gateway-ticker'
              tabIndex={0}
              aria-label={t('Models and pricing')}
            >
              <div className='gateway-ticker-track' ref={tickerTrack}>
                {[0, 1].map((copy) => (
                  <div
                    className='gateway-ticker-set'
                    key={copy}
                    aria-hidden={copy === 1 || undefined}
                  >
                    {ticker.map((model) => (
                      <div
                        className='gateway-ticker-item'
                        key={model.model_name}
                      >
                        <strong>{model.model_name}</strong>
                        <ModelPriceCell
                          model={model}
                          options={{
                            ...options,
                            selectedGroup: model.enable_groups[0],
                          }}
                          showExpression={false}
                        />
                        <small>{model.enable_groups[0]}</small>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
          {pricing.isLoading && (
            <p className='gateway-data-message'>{t('Loading...')}</p>
          )}
        </div>
      </section>

      <section className='gateway-section gateway-models' id='home-models'>
        <div className='gateway-container'>
          <p className='gateway-eyebrow'>{t('Models and pricing')}</p>
          <div className='gateway-section-heading'>
            <div>
              <h2>{t('Popular models. Available groups.')}</h2>
              <p>
                {t('{{models}} models · {{groups}} groups', {
                  models: models.length,
                  groups: groups.size,
                })}
              </p>
            </div>
            <Link to='/pricing' className='gateway-text-link'>
              {t('View all models')} →
            </Link>
          </div>
          <p className='gateway-price-note'>
            {t(
              'Live catalog prices. Units and currency follow your site settings; final charges depend on the selected group and usage.'
            )}
          </p>
          <div className='gateway-model-catalog'>
            <div className='gateway-model-desktop'>
              <ModelCardGrid
                models={catalogModels}
                gridClassName='gateway-model-card-grid'
                tokenUnit='M'
                priceRate={pricing.priceRate}
                usdExchangeRate={pricing.usdExchangeRate}
                onModelClick={(modelName) => {
                  void navigate({
                    to: '/pricing/$modelId',
                    params: { modelId: modelName },
                  })
                }}
              />
            </div>
            {catalogModels.length > 0 && (
              <div className='gateway-model-table gateway-model-compact'>
                <div className='gateway-model-table-head'>
                  <span>{t('Model')}</span>
                  <span>{t('Available groups')}</span>
                  <span>{t('Price')}</span>
                  <span />
                </div>
                {catalogModels.map((model) => (
                  <div className='gateway-model-row' key={model.model_name}>
                    <div className='gateway-model-identity'>
                      <span className='gateway-model-icon'>
                        {model.icon || model.vendor_icon
                          ? getLobeIcon(
                              model.icon || model.vendor_icon || '',
                              27
                            )
                          : model.model_name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <strong>{model.model_name}</strong>
                        <small>{model.vendor_name}</small>
                      </div>
                    </div>
                    <div className='gateway-model-groups'>
                      {model.enable_groups.slice(0, 3).map((group) => (
                        <span key={group}>{group}</span>
                      ))}
                      {pricing.usableGroup[model.enable_groups[0]]?.desc && (
                        <p className='gateway-group-description'>
                          {pricing.usableGroup[model.enable_groups[0]].desc}
                        </p>
                      )}
                      {model.enable_groups.length > 3 && (
                        <small>+{model.enable_groups.length - 3}</small>
                      )}
                    </div>
                    <div className='gateway-model-price'>
                      <ModelPriceCell
                        model={model}
                        options={{
                          ...options,
                          selectedGroup: model.enable_groups[0],
                        }}
                        showExpression={false}
                      />
                      <small>{model.enable_groups[0]}</small>
                    </div>
                    <Link
                      className='gateway-model-more'
                      to='/pricing/$modelId'
                      params={{ modelId: model.model_name }}
                    >
                      {t('Details')} ↗
                    </Link>
                  </div>
                ))}
              </div>
            )}
            {pricing.isLoading && (
              <p className='gateway-data-message'>{t('Loading...')}</p>
            )}
            {pricing.error && (
              <div className='gateway-data-message'>
                <p>{t('Unable to load model prices.')}</p>
                <Button
                  variant='outline'
                  onClick={() => void pricing.refetch()}
                >
                  {t('Retry')}
                </Button>
              </div>
            )}
            {!pricing.isLoading &&
              !pricing.error &&
              catalogModels.length === 0 && (
                <p className='gateway-data-message'>
                  {t('No models available')}
                </p>
              )}
          </div>
        </div>
      </section>

      <section className='gateway-section'>
        <div className='gateway-container'>
          <p className='gateway-eyebrow'>{t('Quick start')}</p>
          <div className='gateway-section-heading'>
            <h2>{t('From configuration to your first call.')}</h2>
            <Link to='/pricing' className='gateway-text-link'>
              {t('Explore models')} →
            </Link>
          </div>
          <div className='gateway-step-grid'>
            {steps.map((step, index) => (
              <article className='gateway-step' key={step.sub}>
                <div className='gateway-step-top'>
                  <span>STEP 0{index + 1}</span>
                  <small>{step.label}</small>
                </div>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
                <Link to={step.href} className='gateway-text-link'>
                  {step.label} →
                </Link>
                <GatewayQuickstartPreview
                  step={index}
                  model={featured[0]}
                  options={options}
                  baseUrl={baseUrl}
                />
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className='gateway-section gateway-insights'>
        <div className='gateway-container'>
          <p className='gateway-eyebrow'>{t('Usage and insights')}</p>
          <div className='gateway-section-heading'>
            <h2>{t('Understand your models. Control your costs.')}</h2>
          </div>
          <div className='gateway-insight-grid'>
            <Link to='/rankings' className='gateway-insight'>
              <div className='gateway-bars' aria-hidden='true'>
                {[35, 65, 48, 82, 72, 95, 80].map((height) => (
                  <i key={height} style={{ height: `${height}%` }} />
                ))}
              </div>
              <h3>{t('Rankings')}</h3>
              <p>{t('Explore model usage and provider trends.')}</p>
              <span>↗</span>
            </Link>
            <Link to='/dashboard' className='gateway-insight'>
              <div className='gateway-led-grid' aria-hidden='true'>
                {Array.from({ length: 40 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
              <h3>{t('Dashboard')}</h3>
              <p>{t('View your account usage in one place.')}</p>
              <span>↗</span>
            </Link>
            <Link to='/wallet' className='gateway-insight'>
              <div className='gateway-cost-art' aria-hidden='true'>
                <i />
                <i />
                <i />
                <i />
              </div>
              <h3>{t('Wallet')}</h3>
              <p>{t('Manage keys, balance and request logs.')}</p>
              <span>↗</span>
            </Link>
          </div>
        </div>
      </section>
      <section className='gateway-contact gateway-container'>
        <div>
          <p className='gateway-eyebrow'>{systemName}</p>
          <h2>{t('Your next idea starts here.')}</h2>
        </div>
        <div className='gateway-actions'>
          <Button className='gateway-primary' render={<Link to={keyRoute} />}>
            {t('Get started')} ↗
          </Button>
          <Link to='/about' className='gateway-text-link'>
            {t('About')} →
          </Link>
        </div>
      </section>
    </main>
  )
}
