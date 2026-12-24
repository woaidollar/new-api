import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { UsagePanel } from '@/features/dashboard/components/models/log-stat-cards'
import {
  DEFAULT_DASHBOARD_CHART_PREFERENCES,
  USAGE_COLORS,
} from '@/features/dashboard/constants'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber, formatQuota } from '@/lib/format'
import { getLobeIcon } from '@/lib/lobe-icon'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { buildDemoUsage, demoModels } from '../lib/showcase'

const countDurationMs = 1500

const preferences = {
  ...DEFAULT_DASHBOARD_CHART_PREFERENCES,
  consumptionDistributionChart: 'bar' as const,
}

function useDemoCountUp() {
  const reducedMotion = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(() =>
    typeof IntersectionObserver === 'undefined' ? 1 : 0
  )

  useEffect(() => {
    const root = section.current
    const preview = panel.current
    if (!root || !preview || typeof IntersectionObserver === 'undefined') return

    let animation: ReturnType<typeof animate> | undefined
    let observer: IntersectionObserver | undefined
    const detach = () => {
      root.removeEventListener('pointerenter', start)
      root.removeEventListener('focusin', start)
      observer?.disconnect()
    }
    function start() {
      if (animation) return
      detach()
      if (reducedMotion) {
        setProgress(1)
        return
      }
      animation = animate(0, 1, {
        duration: countDurationMs / 1000,
        ease: (value) => 1 - (1 - value) ** 3,
        onUpdate: (value: number) => setProgress(value),
      })
    }

    // The homepage preloads this section well before it reaches the viewport.
    root.addEventListener('pointerenter', start)
    root.addEventListener('focusin', start)
    if (root.matches(':hover')) {
      start()
    } else if (window.matchMedia('(hover: none)').matches) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) start()
        },
        { threshold: 0.1 }
      )
      observer.observe(preview)
    }
    return () => {
      detach()
      animation?.stop()
    }
  }, [reducedMotion])

  const duration = reducedMotion ? 0 : countDurationMs
  return { section, panel, progress, duration }
}

export function HomeUsageDemo() {
  const { section, panel, progress, duration } = useDemoCountUp()
  const chartReady = useInView(panel, {
    once: true,
    margin: '600px 0px',
    initial: typeof IntersectionObserver === 'undefined',
  })
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [period, setPeriod] = useState<'hour' | 'day'>('hour')
  const quotaPerUnit = useSystemConfigStore(
    (state) => state.config.currency.quotaPerUnit
  )
  const { data, ranking, total } = useMemo(
    () => buildDemoUsage(period, quotaPerUnit),
    [period, quotaPerUnit]
  )
  const calls = demoModels.map((model) => (
    <div className='showcase-call' key={model.name}>
      {getLobeIcon(model.icon, 19)}
      <div>
        {model.name}
        <small>
          {formatNumber(Math.round(model.input * progress), locale)} →{' '}
          {formatNumber(Math.round(model.output * progress), locale)}
        </small>
      </div>
      <span>
        {formatQuota(Math.round(model.cost * quotaPerUnit * progress))}
      </span>
    </div>
  ))
  return (
    <section ref={section} className='showcase-block' id='home-analytics'>
      <div className='showcase-label'>{t('Dashboard preview')}</div>
      <div className='showcase-heading'>
        <div>
          <h2>
            {t('Every request.')}
            <br />
            {t('See where your money goes.')}
          </h2>
          <p>
            {t(
              'Switch between cost, requests and token usage to compare models over time.'
            )}
          </p>
        </div>
        <div className='showcase-period'>
          <Button
            size='sm'
            variant='ghost'
            aria-pressed={period === 'hour'}
            onClick={() => setPeriod('hour')}
          >
            {t('Last 24h')}
          </Button>
          <Button
            size='sm'
            variant='ghost'
            aria-pressed={period === 'day'}
            onClick={() => setPeriod('day')}
          >
            {t('Last 7 days')}
          </Button>
        </div>
      </div>
      <div ref={panel} className='showcase-window'>
        <div className='showcase-title'>
          <h3>
            <i aria-hidden='true' />
            {t('Model Call Analytics')}
          </h3>
          <span>{t('Demo data')}</span>
        </div>
        <div className='showcase-dashboard'>
          <UsagePanel
            loading={!chartReady}
            data={data}
            ranking={ranking}
            preferences={preferences}
            countProgress={progress}
            barEntrance={progress === 0 ? 'pending' : duration}
            minutes={period === 'hour' ? 1440 : 10080}
            granularity={period}
          />
          <aside>
            <div>
              <h3>{t('Model spending ranking')}</h3>
              {ranking.map(([model, amount], i) => {
                const share = total ? (amount / total) * 100 * progress : 0
                return (
                  <div className='showcase-rank' key={model}>
                    <div>
                      <span>{model}</span>
                      <span>{formatNumber(share, locale)}%</span>
                    </div>
                    <div>
                      <i
                        style={{
                          width: `${share}%`,
                          backgroundColor: USAGE_COLORS[i],
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
            <div>
              <h3>{t('Recent calls')}</h3>
              <div className='showcase-calls' data-running={progress > 0}>
                <div className='showcase-calls-track'>
                  {calls}
                  <div className='showcase-calls-copy' aria-hidden='true'>
                    {calls}
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
