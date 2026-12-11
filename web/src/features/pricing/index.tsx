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
import { AlignLeft, Image as ImageIcon, Video } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PublicLayout } from '@/components/layout'
import { PageTransition } from '@/components/page-transition'
import { Button } from '@/components/ui/button'
import { useGroupLabel } from '@/hooks/use-group-label'
import { getLobeIcon } from '@/lib/lobe-icon'
import { resolveLocalizedDescription } from '@/lib/localized-description'

import { ModelDetailsDrawer } from './components'
import {
  MarketplacePricingTable,
  type MarketplacePriceMode,
} from './components/marketplace-pricing-table'
import { usePricingData } from './hooks/use-pricing-data'
import {
  getMarketplaceContextLengthThresholds,
  getMarketplaceDiscountInZhe,
  supportsMarketplaceContextTierSwitch,
  type MarketplaceContextTier,
} from './lib/marketplace-prices'
import {
  getGroupCategory,
  getGroupsForModels,
  getModelsForCategory,
  type ModelCategory,
} from './lib/model-category'

const CATEGORY_OPTIONS: Array<{
  id: ModelCategory
  label: string
  Icon: typeof AlignLeft
}> = [
  { id: 'text', label: 'General model', Icon: AlignLeft },
  { id: 'image', label: 'Image model', Icon: ImageIcon },
  { id: 'video', label: 'Video model', Icon: Video },
]

function formatContextLength(length: number): string {
  if (length >= 1_000_000) {
    const millions = length / 1_000_000
    return `${Number(millions.toFixed(millions % 1 === 0 ? 0 : 1))}M`
  }
  const thousands = length / 1_000
  return `${Number(thousands.toFixed(thousands % 1 === 0 ? 0 : 1))}K`
}

export function Pricing() {
  const { t, i18n } = useTranslation()
  const groupLabel = useGroupLabel()
  const pricing = usePricingData()
  const [category, setCategory] = useState<ModelCategory>('text')
  const [selectedVendor, setSelectedVendor] = useState<string | null>(null)
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const [priceMode, setPriceMode] = useState<MarketplacePriceMode>('group')
  const [contextTier, setContextTier] =
    useState<MarketplaceContextTier>('short')
  const [selectedModelName, setSelectedModelName] = useState<string | null>(
    null
  )
  const videoModels = useMemo(
    () => getModelsForCategory(pricing.models, 'video'),
    [pricing.models]
  )
  const showVideoComingSoon =
    !pricing.isLoading && !pricing.error && videoModels.length === 0

  const categoryModels = useMemo(
    () => getModelsForCategory(pricing.models, category),
    [pricing.models, category]
  )
  const vendors = useMemo(
    () =>
      pricing.vendors
        .filter((vendor) =>
          categoryModels.some((model) => model.vendor_id === vendor.id)
        )
        .sort((a, b) => a.name.localeCompare(b.name, 'en')),
    [categoryModels, pricing.vendors]
  )
  const activeVendor =
    vendors.find((vendor) => vendor.name === selectedVendor) ?? vendors[0]
  const vendorModels = useMemo(
    () =>
      categoryModels.filter((model) => model.vendor_id === activeVendor?.id),
    [activeVendor?.id, categoryModels]
  )
  const groups = useMemo(
    () =>
      getGroupsForModels(vendorModels).filter(
        (group) => getGroupCategory(group) === category
      ),
    [category, vendorModels]
  )
  const activeGroup =
    groups.find((group) => group === selectedGroup) ?? groups[0]
  const groupModels = activeGroup
    ? vendorModels.filter((model) =>
        (model.enable_groups ?? []).includes(activeGroup)
      )
    : []
  const selectedModel = pricing.models.find(
    (model) => model.model_name === selectedModelName
  )
  const groupRatio = activeGroup
    ? (pricing.usableGroup[activeGroup]?.ratio ??
      pricing.groupRatio[activeGroup] ??
      1)
    : 1
  const groupDescription = activeGroup
    ? resolveLocalizedDescription(
        pricing.usableGroup[activeGroup]?.desc,
        i18n.resolvedLanguage || i18n.language
      )
    : ''
  const contextTierModels = groupModels
    .filter(supportsMarketplaceContextTierSwitch)
    .map((model) => ({
      model,
      thresholds: getMarketplaceContextLengthThresholds(model),
    }))
    .filter(({ thresholds }) => thresholds.length > 0)
  const contextThresholdCounts = new Map<number, number>()
  for (const { thresholds } of contextTierModels) {
    for (const threshold of thresholds) {
      contextThresholdCounts.set(
        threshold,
        (contextThresholdCounts.get(threshold) ?? 0) + 1
      )
    }
  }
  const contextThreshold = [...contextThresholdCounts.entries()].sort(
    (a, b) => b[1] - a[1] || b[0] - a[0]
  )[0]?.[0]
  const contextTierModelNames = contextTierModels.map(
    ({ model }) => model.model_name
  )

  return (
    <PublicLayout
      showMainContainer={false}
      headerProps={{ compactOnScroll: false, className: 'public-wide-header' }}
    >
      <div className='pricing-catalog marketplace-catalog min-h-svh'>
        <PageTransition className='marketplace-container plaza-container'>
          <main className='plaza-page'>
            {pricing.isLoading && <div className='plaza-loading' />}
            {!pricing.isLoading && pricing.error && (
              <div className='plaza-state' role='alert'>
                <p>{t('Unable to load model prices.')}</p>
                <Button
                  variant='outline'
                  onClick={() => void pricing.refetch()}
                >
                  {t('Retry')}
                </Button>
              </div>
            )}

            {!pricing.isLoading && !pricing.error && (
              <div id='plaza-catalog-panel'>
                <section
                  className='plaza-price-panel'
                  aria-label={t('Groups and pricing')}
                >
                  <header className='plaza-price-heading'>
                    <div className='plaza-price-title'>
                      <h1>{t('Groups and pricing')}</h1>
                      <p className='plaza-rules-inline'>
                        {pricing.benchmarkUsdExchangeRateDate
                          ? t(
                              'Daily USD/CNY reference rate · {{date}} · 1 USD = CNY {{rate}}',
                              {
                                date: pricing.benchmarkUsdExchangeRateDate,
                                rate: Number(
                                  pricing.benchmarkUsdExchangeRate.toFixed(4)
                                ),
                              }
                            )
                          : t(
                              'Daily USD/CNY reference rate unavailable · using site setting · 1 USD = CNY {{rate}}',
                              {
                                rate: Number(
                                  pricing.usdExchangeRate.toFixed(4)
                                ),
                              }
                            )}
                      </p>
                    </div>
                    <div
                      className='plaza-price-mode'
                      role='group'
                      aria-label={t('Price display')}
                    >
                      <Button
                        type='button'
                        variant={priceMode === 'group' ? 'default' : 'ghost'}
                        className={
                          priceMode === 'group'
                            ? 'plaza-price-mode-active'
                            : undefined
                        }
                        aria-pressed={priceMode === 'group'}
                        onClick={() => setPriceMode('group')}
                      >
                        {t('Group price')}
                      </Button>
                      <Button
                        type='button'
                        variant={
                          priceMode === 'benchmark' ? 'default' : 'ghost'
                        }
                        className={
                          priceMode === 'benchmark'
                            ? 'plaza-price-mode-active'
                            : undefined
                        }
                        aria-pressed={priceMode === 'benchmark'}
                        onClick={() => setPriceMode('benchmark')}
                      >
                        {t('Official reference')}
                      </Button>
                    </div>
                  </header>

                  <section className='plaza-selection-panel'>
                    <div
                      className='plaza-category-tabs'
                      role='tablist'
                      aria-label={t('Model type')}
                    >
                      {CATEGORY_OPTIONS.map(({ id, label, Icon }) => (
                        <Button
                          key={id}
                          type='button'
                          role='tab'
                          aria-selected={category === id}
                          aria-controls='plaza-catalog-panel'
                          variant='ghost'
                          className='plaza-category-tab'
                          onClick={() => {
                            setCategory(id)
                            setSelectedGroup(null)
                          }}
                        >
                          <Icon aria-hidden='true' />
                          {t(label)}
                          {id === 'video' && showVideoComingSoon && (
                            <span className='plaza-coming-soon'>
                              {t('Coming soon')}
                            </span>
                          )}
                        </Button>
                      ))}
                    </div>
                    <div className='plaza-vendors' aria-label={t('Vendors')}>
                      {vendors.length ? (
                        vendors.map((vendor) => {
                          const isSelected = activeVendor?.id === vendor.id
                          const vendorIcon = vendor.icon
                            ? getLobeIcon(vendor.icon, 22)
                            : null
                          return (
                            <Button
                              key={vendor.id}
                              type='button'
                              variant='ghost'
                              aria-pressed={isSelected}
                              className='plaza-vendor'
                              onClick={() => {
                                setSelectedVendor(vendor.name)
                                setSelectedGroup(null)
                              }}
                            >
                              {vendorIcon}
                              <span>{vendor.name}</span>
                            </Button>
                          )
                        })
                      ) : (
                        <p className='plaza-empty-inline'>
                          {t('No vendors available.')}
                        </p>
                      )}
                    </div>
                  </section>

                  {groups.length > 0 ? (
                    <>
                      <div className='plaza-groups' aria-label={t('Groups')}>
                        {groups.map((group) => {
                          const ratio =
                            pricing.usableGroup[group]?.ratio ??
                            pricing.groupRatio[group] ??
                            1
                          const discountInZhe = getMarketplaceDiscountInZhe(
                            ratio,
                            pricing.priceRate,
                            pricing.benchmarkUsdExchangeRate
                          )
                          return (
                            <Button
                              key={group}
                              type='button'
                              variant='ghost'
                              aria-pressed={activeGroup === group}
                              className='plaza-group-card'
                              onClick={() => setSelectedGroup(group)}
                            >
                              <span className='plaza-group-card-title'>
                                {groupLabel(group)}
                                <span>
                                  {t('{{discount}}折', {
                                    discount: discountInZhe.toFixed(1),
                                    percent: (discountInZhe * 10).toFixed(0),
                                  })}
                                </span>
                              </span>
                              <span className='plaza-group-card-ratio'>
                                {t(
                                  '{{ratio}}× multiplier · equivalent to {{discount}}折',
                                  {
                                    ratio: Number(ratio.toPrecision(4)),
                                    discount: discountInZhe.toFixed(1),
                                    percent: (discountInZhe * 10).toFixed(0),
                                  }
                                )}
                              </span>
                            </Button>
                          )
                        })}
                      </div>

                      {(groupDescription || contextThreshold !== undefined) && (
                        <div className='plaza-group-description'>
                          {groupDescription && (
                            <div className='plaza-group-description-copy'>
                              <strong>{t('Group introduction')}</strong>
                              <span title={groupDescription}>
                                {groupDescription}
                              </span>
                            </div>
                          )}
                          {contextThreshold !== undefined && (
                            <div
                              className='plaza-context-switch'
                              role='group'
                              aria-label={t('Context length')}
                            >
                              <span>{t('Context length')}</span>
                              <div>
                                <Button
                                  type='button'
                                  variant='ghost'
                                  aria-pressed={contextTier === 'short'}
                                  onClick={() => setContextTier('short')}
                                >
                                  {t('≤ {{length}}', {
                                    length:
                                      formatContextLength(contextThreshold),
                                  })}
                                </Button>
                                <Button
                                  type='button'
                                  variant='ghost'
                                  aria-pressed={contextTier === 'long'}
                                  onClick={() => setContextTier('long')}
                                >
                                  {t('> {{length}}', {
                                    length:
                                      formatContextLength(contextThreshold),
                                  })}
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {priceMode === 'benchmark' && (
                        <p className='plaza-benchmark-note'>
                          {t(
                            'Benchmark values are derived from the site base price, not live quotes from model providers.'
                          )}
                        </p>
                      )}

                      {groupModels.length > 0 ? (
                        <MarketplacePricingTable
                          models={groupModels}
                          groupRatio={groupRatio}
                          priceRate={pricing.priceRate}
                          usdExchangeRate={pricing.usdExchangeRate}
                          benchmarkUsdExchangeRate={
                            pricing.benchmarkUsdExchangeRate
                          }
                          mode={priceMode}
                          contextTier={contextTier}
                          contextTierModelNames={contextTierModelNames}
                          onModelClick={setSelectedModelName}
                        />
                      ) : (
                        <p className='plaza-empty-inline'>
                          {t('No models are available in this group.')}
                        </p>
                      )}
                    </>
                  ) : (
                    <div className='plaza-empty-state'>
                      {t('No model groups are available for this vendor.')}
                    </div>
                  )}
                </section>
              </div>
            )}
          </main>

          {selectedModel && (
            <ModelDetailsDrawer
              open
              onOpenChange={(open) => {
                if (!open) setSelectedModelName(null)
              }}
              model={selectedModel}
              groupRatio={pricing.groupRatio}
              usableGroup={pricing.usableGroup}
              endpointMap={
                pricing.endpointMap as Record<
                  string,
                  { path?: string; method?: string }
                >
              }
              autoGroups={pricing.autoGroups}
              priceRate={pricing.priceRate}
              usdExchangeRate={pricing.usdExchangeRate}
              tokenUnit='M'
              showRechargePrice
            />
          )}
        </PageTransition>
      </div>
    </PublicLayout>
  )
}
