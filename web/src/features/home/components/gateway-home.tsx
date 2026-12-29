import { Link } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { openAuthDialog } from '@/features/auth/lib/auth-prompt'
import { ModelPriceCell } from '@/features/pricing/components/model-price-cell'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { sortModels } from '@/features/pricing/lib/filters'
import { useStatus } from '@/hooks/use-status'
import { getLobeIcon } from '@/lib/lobe-icon'

import { selectQuickstartModel } from '../lib/quickstart-model'
import { GatewayBackdrop } from './gateway-backdrop'
import { GatewayContact } from './gateway-contact'
import { GatewayScene, type HomeScene } from './gateway-scene'

import '../gateway-home.css'

const HomeShowcase = lazy(() =>
  import('./home-showcase').then((module) => ({
    default: module.HomeShowcase,
  }))
)

export function GatewayHome(props: { isAuthenticated: boolean }) {
  const { t, i18n } = useTranslation()
  const heroRef = useRef<HTMLElement>(null)
  const showcaseRef = useRef<HTMLDivElement>(null)
  const [showcaseReady, setShowcaseReady] = useState(() =>
    ['#home-models', '#home-analytics'].includes(window.location.hash)
  )
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    // Let tall/mobile heroes scroll fully before the next panel covers them.
    const observer = new ResizeObserver(() => {
      hero.style.setProperty('--hero-height', `${hero.offsetHeight}px`)
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (showcaseReady) return
    const section = showcaseRef.current
    if (!section) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShowcaseReady(true)
          observer.disconnect()
        }
      },
      // The hero is at least one viewport tall. Ignore edge contact on first paint.
      { rootMargin: '0px 0px -1px' }
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [showcaseReady])
  const [scene, setScene] = useState<HomeScene>('code')
  const [visibleScene, setVisibleScene] = useState<HomeScene>('code')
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
  const pricing = usePricingData(true, false)
  const { status } = useStatus()
  const models = useMemo(
    () =>
      sortModels(pricing.models, 'recommended', pricing.modelOrder).filter(
        (model) => model.enable_groups?.length > 0
      ),
    [pricing.models, pricing.modelOrder]
  )
  const quickstartModel = useMemo(
    () => selectQuickstartModel(models, pricing.modelOrder),
    [models, pricing.modelOrder]
  )
  const activeVendors = useMemo(() => {
    const vendorIds = new Set(models.map((model) => model.vendor_id))
    return pricing.vendors.filter((vendor) => vendorIds.has(vendor.id))
  }, [pricing.vendors, models])
  const featuredVendors = useMemo(() => {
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
      const index = priority.indexOf(name.toLowerCase())
      return index < 0 ? priority.length : index
    }
    return [...activeVendors]
      .sort((a, b) => rank(a.name) - rank(b.name))
      .slice(0, 7)
  }, [activeVendors])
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
    return activeVendors
      .filter((vendor) => !excluded.has(vendor.name.trim().toLowerCase()))
      .sort((a, b) =>
        (alphabeticNames[a.name.trim()] ?? a.name.trim()).localeCompare(
          alphabeticNames[b.name.trim()] ?? b.name.trim(),
          'en',
          { sensitivity: 'base' }
        )
      )
  }, [activeVendors])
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
  const baseUrl = `${((typeof status?.server_address === 'string' && status.server_address.trim()) || window.location.origin).replace(/\/+$/, '').replace(/\/v1$/, '')}/v1`
  const options = {
    tokenUnit: 'M' as const,
    priceRate: pricing.priceRate,
    usdExchangeRate: pricing.usdExchangeRate,
  }
  return (
    <main className='gateway-home'>
      <section className='gateway-hero' ref={heroRef}>
        <GatewayBackdrop scene={visibleScene} reducedMotion={reducedMotion} />
        <div className='gateway-container gateway-hero-grid'>
          <div className='gateway-hero-copy'>
            <p className='gateway-eyebrow'>
              {t('Multi-model access, unified management')}
            </p>
            <h1>
              {t('One gateway.')}
              <br />
              <span className={i18n.language.toLowerCase().startsWith('zh') ? 'gateway-hero-tagline-cjk' : undefined}>{t('Connect to the world’s leading AI models.')}</span>
            </h1>
            <div className='gateway-actions'>
              <Button
                className='gateway-primary'
                render={props.isAuthenticated ? <Link to='/keys' /> : undefined}
                onClick={
                  props.isAuthenticated
                    ? undefined
                    : () => openAuthDialog('/keys')
                }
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
              {featuredVendors.map((vendor) => (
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
            onVisibleSceneChange={setVisibleScene}
            onSceneChange={setScene}
            onPause={setPaused}
            reducedMotion={reducedMotion}
            baseUrl={baseUrl}
            model={quickstartModel?.model_name || 'MODEL_ID'}
          />
        </div>
        <div className='gateway-supported gateway-container'>
          <div className='gateway-supported-heading'>
            <span>{t('Leading AI models')}</span>
            <p>{t('One API, multiple models')}</p>
            <Link to='/pricing'>{t('View all models')} →</Link>
          </div>
          <div
            className='gateway-supported-logos'
            data-sparse={supportedVendors.length <= 4}
          >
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

      <div className='gateway-content-panel'>
        <div ref={showcaseRef}>
          {showcaseReady ? (
            <Suspense
              fallback={
                <div
                  className='gateway-insights-placeholder'
                  aria-busy='true'
                />
              }
            >
              <HomeShowcase />
            </Suspense>
          ) : (
            <div className='gateway-insights-placeholder' aria-hidden='true' />
          )}
        </div>
        <GatewayContact />
      </div>
    </main>
  )
}
