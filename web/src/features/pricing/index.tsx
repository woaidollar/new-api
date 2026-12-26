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
import { Check, LayoutGrid, List } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  DataTableViewModeToggle,
  useDataTableViewMode,
} from '@/components/data-table'
import { PublicLayout } from '@/components/layout'
import { PageTransition } from '@/components/page-transition'
import { Button } from '@/components/ui/button'
import { useGroupLabel } from '@/hooks/use-group-label'
import { getLobeIcon } from '@/lib/lobe-icon'
import { resolveLocalizedDescription } from '@/lib/localized-description'

import { MarketplacePricingCard } from './components/marketplace-pricing-card'
import {
  MarketplaceBillingPeriodSwitch,
  MarketplacePricingTable,
  type MarketplaceBillingPeriod,
} from './components/marketplace-pricing-table'
import { usePricingData } from './hooks/use-pricing-data'
import { getMarketplaceCurrencyLabel } from './lib/marketplace-currency'
import {
  formatContextLength,
  getMarketplaceContextLengthThresholds,
  getMarketplaceDiscountInZhe,
  getMarketplacePricingRows,
  getMarketplaceSavingsPercent,
  supportsMarketplaceContextTierSwitch,
  type MarketplaceContextTier,
} from './lib/marketplace-prices'
import { getGroupsForModels } from './lib/model-category'

const ModelDetailsDialog = lazy(() =>
  import('./components/model-details').then(({ ModelDetailsDialog }) => ({
    default: ModelDetailsDialog,
  }))
)

const VENDOR_ORDER = [
  'anthropic',
  'openai',
  'google',
  'meta',
  'spacexsi',
  'deepseek',
]

export function Pricing() {
  const { t, i18n } = useTranslation()
  const groupLabel = useGroupLabel()
  const pricing = usePricingData()
  const [viewMode, setViewMode] = useDataTableViewMode({ defaultMode: 'card' })
  const [selectedVendor, setSelectedVendor] = useState<string | null>(null)
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const [period, setPeriod] = useState<MarketplaceBillingPeriod>('off_peak')
  const [contextTier, setContextTier] =
    useState<MarketplaceContextTier>('short')
  const [selectedModelName, setSelectedModelName] = useState<string | null>(
    null
  )
  const vendors = useMemo(
    () =>
      pricing.vendors
        .filter((vendor) =>
          pricing.models.some((model) => model.vendor_id === vendor.id)
        )
        .sort((a, b) => {
          const rank = (name: string) => {
            const index = VENDOR_ORDER.indexOf(name.trim().toLowerCase())
            return index < 0 ? VENDOR_ORDER.length : index
          }
          return (
            rank(a.name) - rank(b.name) || a.name.localeCompare(b.name, 'en')
          )
        }),
    [pricing.models, pricing.vendors]
  )
  const activeVendor =
    vendors.find((vendor) => vendor.name === selectedVendor) ?? vendors[0]
  const vendorMark = activeVendor?.icon?.split('.')[0]
  const vendorModels = useMemo(
    () =>
      pricing.models.filter((model) => model.vendor_id === activeVendor?.id),
    [activeVendor?.id, pricing.models]
  )
  const groups = useMemo(() => getGroupsForModels(vendorModels), [vendorModels])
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
  const contextTierModels = (viewMode === 'table' ? groupModels : [])
    .filter(supportsMarketplaceContextTierSwitch)
    .map((model) => ({
      model,
      thresholds: getMarketplaceContextLengthThresholds(model),
    }))
    .filter(({ thresholds }) => thresholds.length === 1)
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
  const contextTierModelNames = contextTierModels
    .filter(({ thresholds }) => thresholds[0] === contextThreshold)
    .map(({ model }) => model.model_name)

  const showPeriodSwitch =
    viewMode === 'table' &&
    groupModels.some((model) => {
      const rows = getMarketplacePricingRows(
        model,
        groupRatio,
        pricing.priceRate,
        pricing.usdExchangeRate
      )
      return (['off_peak', 'peak'] as const).every((kind) =>
        rows.some((row) => row.isTimePricing && row.periodKind === kind)
      )
    })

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
                      <h1>{t('Model marketplace')}</h1>
                      <p className='plaza-rules-inline'>
                        {pricing.benchmarkUsdExchangeRateDate
                          ? t(
                              'Daily USD/CNH reference rate · {{date}} · 1 USD = CNH {{rate}}',
                              {
                                date: pricing.benchmarkUsdExchangeRateDate,
                                rate: Number(
                                  pricing.benchmarkUsdExchangeRate.toFixed(4)
                                ),
                              }
                            )
                          : t(
                              'Daily USD/CNH reference rate unavailable · using site setting · 1 USD = {{rate}}',
                              {
                                rate: Number(
                                  pricing.usdExchangeRate.toFixed(4)
                                ),
                              }
                            )}
                      </p>
                    </div>
                    <dl className='plaza-stats'>
                      <div>
                        <dt>{t('Available Models')}</dt>
                        <dd>{pricing.models.length}</dd>
                      </div>
                      <div>
                        <dt>{t('Vendors')}</dt>
                        <dd>{vendors.length}</dd>
                      </div>
                      <div>
                        <dt>{t('Groups')}</dt>
                        <dd>{groups.length}</dd>
                      </div>
                    </dl>
                  </header>

                  <section className='plaza-selection-panel'>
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
                              <span className='plaza-vendor-count'>
                                {
                                  pricing.models.filter(
                                    (model) => model.vendor_id === vendor.id
                                  ).length
                                }
                              </span>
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
                          const description = resolveLocalizedDescription(
                            pricing.usableGroup[group]?.desc,
                            i18n.resolvedLanguage || i18n.language
                          )
                          const ratio =
                            pricing.usableGroup[group]?.ratio ??
                            pricing.groupRatio[group] ??
                            1
                          const discountInZhe = getMarketplaceDiscountInZhe(
                            ratio,
                            pricing.priceRate,
                            pricing.benchmarkUsdExchangeRate
                          )
                          const savings = getMarketplaceSavingsPercent(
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
                              {vendorMark && (
                                <span
                                  className='plaza-group-card-logo'
                                  aria-hidden='true'
                                >
                                  {getLobeIcon(vendorMark, 97)}
                                </span>
                              )}
                              <span className='plaza-group-card-title'>
                                <Check aria-hidden='true' strokeWidth={3} />
                                {groupLabel(group)}
                              </span>
                              {description && (
                                <span className='plaza-group-card-description'>
                                  {description}
                                </span>
                              )}
                              <span className='plaza-group-card-ratio'>
                                <span>
                                  {t('Multiplier')}{' '}
                                  <b>{Number(ratio.toPrecision(4))}×</b>
                                </span>
                                <span>
                                  {t('Approx.')}{' '}
                                  <b>
                                    {t('{{discount}}折', {
                                      discount: discountInZhe.toFixed(1),
                                      percent: (discountInZhe * 10).toFixed(0),
                                    })}
                                  </b>
                                </span>
                                {savings > 0 && (
                                  <span className='plaza-group-savings'>
                                    {t('You save')}{' '}
                                    <b>{Math.round(savings)}%</b>
                                  </span>
                                )}
                              </span>
                            </Button>
                          )
                        })}
                      </div>

                      {groupModels.length > 0 && (
                        <div className='plaza-view-controls'>
                          <DataTableViewModeToggle
                            className='plaza-view-toggle'
                            icons={{ card: LayoutGrid, table: List }}
                            value={viewMode}
                            onChange={setViewMode}
                          />
                          {showPeriodSwitch && (
                            <MarketplaceBillingPeriodSwitch
                              period={period}
                              onChange={setPeriod}
                            />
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

                      {groupModels.length === 0 && (
                        <p className='plaza-empty-inline'>
                          {t('No models are available in this group.')}
                        </p>
                      )}
                      {groupModels.length > 0 && viewMode === 'card' && (
                        <div className='plaza-price-cards'>
                          {groupModels.map((model) => (
                            <MarketplacePricingCard
                              key={model.model_name}
                              model={model}
                              selectedGroup={activeGroup}
                              groupRatio={groupRatio}
                              priceRate={pricing.priceRate}
                              usdExchangeRate={pricing.usdExchangeRate}
                              onModelClick={setSelectedModelName}
                            />
                          ))}
                        </div>
                      )}
                      {groupModels.length > 0 && viewMode === 'table' && (
                        <MarketplacePricingTable
                          selectedGroup={activeGroup}
                          models={groupModels}
                          groupRatio={groupRatio}
                          priceRate={pricing.priceRate}
                          usdExchangeRate={pricing.usdExchangeRate}
                          benchmarkUsdExchangeRate={
                            pricing.benchmarkUsdExchangeRate
                          }
                          period={period}
                          contextTier={contextTier}
                          contextTierModelNames={contextTierModelNames}
                          onModelClick={setSelectedModelName}
                        />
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
            <Suspense fallback={null}>
              <ModelDetailsDialog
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
                currencyCodeOverride={getMarketplaceCurrencyLabel()}
                tokenUnit='M'
                showRechargePrice
              />
            </Suspense>
          )}
        </PageTransition>
      </div>
    </PublicLayout>
  )
}
