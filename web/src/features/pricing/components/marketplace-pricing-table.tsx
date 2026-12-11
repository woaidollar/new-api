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
import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import {
  getMarketplacePricingRows,
  getMarketplaceSavingsPercent,
  type MarketplaceContextTier,
  type MarketplacePriceField,
  type MarketplacePricingRow,
} from '../lib/marketplace-prices'
import type { PricingModel } from '../types'

export type MarketplacePriceMode = 'group' | 'benchmark'

type MarketplacePricingTableProps = {
  models: PricingModel[]
  groupRatio: number
  priceRate: number
  usdExchangeRate: number
  benchmarkUsdExchangeRate: number
  mode: MarketplacePriceMode
  contextTier?: MarketplaceContextTier
  contextTierModelNames?: string[]
  onModelClick?: (modelName: string) => void
}

const PRICE_COLUMNS: Array<{
  field: MarketplacePriceField
  title: string
}> = [
  { field: 'inputPrice', title: 'Input price' },
  { field: 'outputPrice', title: 'Output price' },
  { field: 'cacheReadPrice', title: 'Cache Read' },
  { field: 'cacheCreatePrice', title: 'Cache write' },
  { field: 'cacheCreate1hPrice', title: 'Cache Write (1h)' },
  { field: 'cacheCreate12hPrice', title: 'Cache Write (12h)' },
]

function tierPeriodLabel(
  label: string | undefined,
  t: (key: string) => string
) {
  const normalized = label?.trim().toLowerCase().replaceAll('-', '_')
  if (normalized === 'peak' || normalized === 'high_peak') {
    return t('Peak period')
  }
  if (
    normalized === 'off_peak' ||
    normalized === 'idle' ||
    normalized === 'offpeak'
  ) {
    return t('Off-peak period')
  }
  return label ? t(label) : t('All time')
}

function getPricingRowKey(row: MarketplacePricingRow) {
  const prices = Object.entries(row.prices)
    .map(
      ([field, price]) =>
        `${field}:${price?.groupPrice ?? ''}:${price?.benchmarkPrice ?? ''}`
    )
    .join('|')
  const context = row.contextConditions
    ?.map(({ op, value }) => `${op}${value}`)
    .join('&')
  return [
    row.periodKind,
    row.periodLabel,
    row.periodCondition,
    context,
    prices,
  ].join(':')
}

function formatContextLength(length: number): string {
  if (length >= 1_000_000) {
    const millions = length / 1_000_000
    return `${Number(millions.toFixed(millions % 1 === 0 ? 0 : 1))}M`
  }
  const thousands = length / 1_000
  return `${Number(thousands.toFixed(thousands % 1 === 0 ? 0 : 1))}K`
}

function PriceValue(props: {
  groupPrice?: string
  benchmarkPrice?: string
  mode: MarketplacePriceMode
}) {
  const { t } = useTranslation()
  const primary =
    props.mode === 'group' ? props.groupPrice : props.benchmarkPrice
  const reference =
    props.mode === 'group' ? props.benchmarkPrice : props.groupPrice
  const referenceLabel =
    props.mode === 'group' ? t('Official price') : t('Group price')

  if (!primary) return <span className='plaza-price-empty'>—</span>

  return (
    <span className='plaza-price-value'>
      <span className='plaza-price-primary'>{primary}</span>
      <span className='plaza-price-unit'>/ {t('1M tokens')}</span>
      {reference && (
        <span className='plaza-price-reference'>
          {referenceLabel} {reference}
        </span>
      )}
    </span>
  )
}

export function MarketplacePricingTable(props: MarketplacePricingTableProps) {
  const { t } = useTranslation()
  const [copiedModel, setCopiedModel] = useState<string | null>(null)
  const models = props.models.map((model) => {
    let modelContextTier: MarketplaceContextTier = 'short'
    if (props.contextTierModelNames?.includes(model.model_name)) {
      modelContextTier = props.contextTier ?? 'short'
    } else if (/anthropic/i.test(model.vendor_name ?? '')) {
      modelContextTier = 'all'
    }
    return {
      model,
      rows: getMarketplacePricingRows(
        model,
        props.groupRatio,
        props.priceRate,
        props.usdExchangeRate,
        modelContextTier
      ),
    }
  })
  const priceColumns = PRICE_COLUMNS.filter(({ field }) =>
    models.some((item) => item.rows.some((row) => row.prices[field]))
  )
  const hasTimePricing = models.some((item) =>
    item.rows.some((row) => row.isTimePricing)
  )
  const hasTierColumn = hasTimePricing
  const hasContextPricing = models.some((item) =>
    item.rows.some((row) => row.contextConditions?.length)
  )
  const tableColumnCount = 1 + (hasTierColumn ? 1 : 0) + priceColumns.length + 1
  const tableColumnWidth = 100 / (tableColumnCount + 0.2)
  const copyModelId = async (modelName: string) => {
    try {
      await navigator.clipboard.writeText(modelName)
      setCopiedModel(modelName)
      toast.success(t('Copied'))
      window.setTimeout(() => setCopiedModel(null), 1200)
    } catch {
      toast.error(t('Copy failed'))
    }
  }

  const renderModelId = (model: PricingModel) => (
    <span className='plaza-model-id'>
      {props.onModelClick ? (
        <button
          type='button'
          className='plaza-model-open'
          onClick={() => props.onModelClick?.(model.model_name)}
        >
          {model.model_name}
        </button>
      ) : (
        model.model_name
      )}
      <Button
        type='button'
        variant='ghost'
        size='icon-xs'
        aria-label={`${t('Copy')} ${model.model_name}`}
        title={t('Copy model ID')}
        onClick={() => void copyModelId(model.model_name)}
      >
        {copiedModel === model.model_name ? (
          <Check aria-hidden='true' />
        ) : (
          <Copy aria-hidden='true' />
        )}
      </Button>
    </span>
  )

  const renderContextTier = (row: MarketplacePricingRow) => {
    if (!row.contextConditions?.length) return null

    const operators: Record<string, string> = {
      '<': '< {{length}}',
      '<=': '≤ {{length}}',
      '>': '> {{length}}',
      '>=': '≥ {{length}}',
    }

    return (
      <span className='plaza-context-tier'>
        {t('Context length')}{' '}
        {row.contextConditions
          .map((condition) =>
            t(operators[condition.op], {
              length: formatContextLength(condition.value),
            })
          )
          .join(' · ')}
      </span>
    )
  }

  const renderPeriod = (row: MarketplacePricingRow) => {
    const label = tierPeriodLabel(row.periodLabel, t)
    return (
      <Badge
        variant='secondary'
        className='plaza-period-badge'
        data-period-kind={row.periodKind ?? 'all'}
      >
        {label}
      </Badge>
    )
  }

  const getSavingsValue = (rows: MarketplacePricingRow[]) => {
    const hasPrices = rows.some((row) => Object.keys(row.prices).length > 0)
    const savings = getMarketplaceSavingsPercent(
      props.groupRatio,
      props.priceRate,
      props.benchmarkUsdExchangeRate
    )
    if (hasPrices && savings > 0) {
      return (
        <span className='plaza-savings'>
          {t('Save {{percent}}%', { percent: Math.round(savings) })}
        </span>
      )
    }
    if (hasPrices && savings < 0) {
      return (
        <span className='plaza-savings plaza-savings-negative'>
          {t('{{percent}}% above benchmark', {
            percent: Math.round(Math.abs(savings)),
          })}
        </span>
      )
    }
    return <span className='plaza-price-empty'>—</span>
  }

  return (
    <div className='plaza-table-scroll'>
      <table
        className={cn(
          'plaza-pricing-table',
          hasTierColumn && 'plaza-pricing-table-time',
          hasContextPricing && 'plaza-pricing-table-context'
        )}
      >
        <colgroup>
          {Array.from({ length: tableColumnCount }, (_, index) => (
            <col
              key={index}
              style={{
                width: `${tableColumnWidth * (index === 0 ? 1.2 : 1)}%`,
              }}
            />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope='col'>{t('Model ID')}</th>
            {hasTierColumn && (
              <th scope='col' className='plaza-billing-period'>
                {t('Billing period')}
              </th>
            )}
            {priceColumns.map((column) => (
              <th key={column.field} scope='col'>
                {t(column.title)}
              </th>
            ))}
            <th scope='col'>{t('Savings')}</th>
          </tr>
        </thead>
        <tbody>
          {models.map(({ model, rows }, modelIndex) => {
            const modelHasContextPricing = rows.some(
              (row) => row.contextConditions?.length
            )
            return rows.map((row, rowIndex) => {
              let modelCell = null
              if (modelHasContextPricing) {
                modelCell = (
                  <th scope='row'>
                    <span className='plaza-model-context-cell'>
                      {renderModelId(model)}
                      {renderContextTier(row)}
                    </span>
                  </th>
                )
              } else if (rowIndex === 0) {
                modelCell = (
                  <th
                    scope='row'
                    rowSpan={rows.length}
                    className={
                      modelIndex === models.length - 1
                        ? 'plaza-pricing-table-edge-span'
                        : undefined
                    }
                  >
                    {renderModelId(model)}
                  </th>
                )
              }
              return (
                <tr
                  key={`${model.id}-${getPricingRowKey(row)}`}
                  data-period-kind={row.periodKind ?? 'all'}
                  className={cn(
                    rowIndex < rows.length - 1 && 'plaza-pricing-table-subrow',
                    modelHasContextPricing &&
                      rowIndex < rows.length - 1 &&
                      'plaza-context-pricing-row'
                  )}
                >
                  {modelCell}
                  {hasTierColumn && (
                    <td className='plaza-billing-period'>
                      {renderPeriod(row)}
                    </td>
                  )}
                  {priceColumns.map((column) => (
                    <td key={column.field}>
                      <PriceValue
                        {...row.prices[column.field]}
                        mode={props.mode}
                      />
                    </td>
                  ))}
                  {(modelHasContextPricing || rowIndex === 0) && (
                    <td
                      rowSpan={modelHasContextPricing ? undefined : rows.length}
                      className={cn(
                        'plaza-pricing-table-savings',
                        modelIndex === models.length - 1 &&
                          !modelHasContextPricing &&
                          'plaza-pricing-table-edge-span'
                      )}
                    >
                      {getSavingsValue(rows)}
                    </td>
                  )}
                </tr>
              )
            })
          })}
        </tbody>
      </table>
      <div className='plaza-mobile-pricing-list'>
        {models.map(({ model, rows }) => (
          <article
            className='plaza-mobile-model'
            data-tiered-pricing={String(
              rows.length > 1 || rows.some((row) => row.isTimePricing)
            )}
            data-context-pricing={
              rows.some((row) => row.contextConditions?.length)
                ? 'true'
                : 'false'
            }
            key={model.id}
          >
            {!rows.some((row) => row.contextConditions?.length) && (
              <header>
                <span className='plaza-mobile-label'>{t('Model ID')}</span>
                {renderModelId(model)}
              </header>
            )}
            {rows.map((row) => {
              const mobilePriceColumns = priceColumns.filter(
                ({ field }) => row.prices[field]
              )
              return (
                <section
                  className='plaza-mobile-price-row'
                  data-period-kind={row.periodKind ?? 'all'}
                  key={getPricingRowKey(row)}
                >
                  {hasTierColumn && (
                    <div className='plaza-mobile-period'>
                      {renderPeriod(row)}
                    </div>
                  )}
                  {row.contextConditions?.length ? (
                    <div className='plaza-mobile-model-context'>
                      {renderModelId(model)}
                      {renderContextTier(row)}
                    </div>
                  ) : null}
                  {mobilePriceColumns.length > 0 && (
                    <div
                      className='plaza-mobile-price-grid'
                      data-price-count={mobilePriceColumns.length}
                    >
                      {mobilePriceColumns.map((column) => (
                        <div
                          className='plaza-mobile-price-item'
                          key={column.field}
                        >
                          <span className='plaza-mobile-label'>
                            {t(column.title)}
                          </span>
                          <PriceValue
                            {...row.prices[column.field]}
                            mode={props.mode}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )
            })}
            <footer>
              <span className='plaza-mobile-label'>{t('Savings')}</span>
              {getSavingsValue(rows)}
            </footer>
          </article>
        ))}
      </div>
    </div>
  )
}
