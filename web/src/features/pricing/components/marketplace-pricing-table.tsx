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
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { getMarketplaceCurrencyLabel } from '../lib/marketplace-currency'
import {
  formatContextLength,
  getMarketplacePricingRows,
  type MarketplaceContextTier,
  type MarketplacePriceField,
  type MarketplacePricingRow,
} from '../lib/marketplace-prices'
import type { PricingModel } from '../types'
import { ModelPriceCell } from './model-price-cell'

type MarketplacePricingTableProps = {
  models: PricingModel[]
  groupRatio: number
  priceRate: number
  usdExchangeRate: number
  benchmarkUsdExchangeRate: number
  selectedGroup?: string
  period?: MarketplaceBillingPeriod
  contextTier?: MarketplaceContextTier
  contextTierModelNames?: string[]
  onModelClick?: (modelName: string) => void
}

const PRICE_COLUMNS: Array<{
  field: MarketplacePriceField
  title: string
}> = [
  { field: 'requestPrice', title: 'Price per request' },
  { field: 'imagePrice', title: 'Price per image' },
  { field: 'inputPrice', title: 'Input price' },
  { field: 'outputPrice', title: 'Output price' },
  { field: 'cacheReadPrice', title: 'Cache Read' },
  { field: 'cacheCreatePrice', title: 'Cache write' },
  { field: 'cacheCreate1hPrice', title: 'Cache Write (1h)' },
  { field: 'cacheCreate12hPrice', title: 'Cache Write (12h)' },
]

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

function PriceValue(props: {
  field?: MarketplacePriceField
  groupPrice?: string
  benchmarkPrice?: string
}) {
  const { t } = useTranslation()
  let unit = '1M tokens'
  if (props.field === 'requestPrice') unit = 'request'
  if (props.field === 'imagePrice') unit = 'image'
  const primary = props.groupPrice
  const reference = props.benchmarkPrice

  if (!primary) return <span className='plaza-price-empty'>—</span>

  return (
    <span className='plaza-price-value'>
      <span className='plaza-price-primary'>{primary}</span>
      <span className='plaza-price-unit'>/ {t(unit)}</span>
      {reference && (
        <span className='plaza-price-reference'>
          {t('Official price')} {reference}
        </span>
      )}
    </span>
  )
}

export type MarketplaceBillingPeriod = 'off_peak' | 'peak'

export function MarketplacePricingTable(props: MarketplacePricingTableProps) {
  const { t } = useTranslation()
  const period = props.period ?? 'off_peak'
  const allModels = props.models.map((model) => {
    const modelContextTier = props.contextTierModelNames?.includes(
      model.model_name
    )
      ? (props.contextTier ?? 'short')
      : 'all'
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
  const hasPeriodSwitch = allModels.some(({ rows }) =>
    (['off_peak', 'peak'] as const).every((kind) =>
      rows.some((row) => row.isTimePricing && row.periodKind === kind)
    )
  )
  const models = allModels.map(({ model, rows }) => ({
    model,
    rows:
      hasPeriodSwitch &&
      rows.some((row) => row.periodKind === 'peak') &&
      rows.some((row) => row.periodKind === 'off_peak')
        ? rows.filter(
            (row) =>
              !row.isTimePricing ||
              row.periodKind === period ||
              row.periodKind === 'other'
          )
        : rows,
  }))
  const priceColumns = PRICE_COLUMNS.filter(({ field }) =>
    models.some((item) => item.rows.some((row) => row.prices[field]))
  )
  const writeLabels = new Set(
    models.flatMap(({ rows }) =>
      rows.flatMap(({ prices }) =>
        prices.cacheCreatePrice
          ? [prices.cacheCreatePrice.shortLabel ?? 'Cache write']
          : []
      )
    )
  )
  const writeLabel =
    writeLabels.size === 1 ? [...writeLabels][0] : 'Cache write'
  const hasContextPricing = models.some((item) =>
    item.rows.some((row) => row.contextConditions?.length)
  )
  const tableColumnCount = 1 + Math.max(1, priceColumns.length)
  const tableColumnWidth = 100 / (tableColumnCount + 0.2)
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
      <CopyButton
        value={model.model_name}
        className='size-6'
        iconClassName='size-3.5 stroke-[1.5]'
        aria-label={`${t('Copy')} ${model.model_name}`}
        tooltip={t('Copy model ID')}
      />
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

  return (
    <div className='plaza-table-scroll'>
      <table
        className={cn(
          'plaza-pricing-table',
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
            {priceColumns.length === 0 && <th scope='col'>{t('Price')}</th>}
            {priceColumns.map((column) => (
              <th key={column.field} scope='col'>
                {t(
                  column.field === 'cacheCreatePrice'
                    ? writeLabel
                    : column.title
                )}
              </th>
            ))}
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
                  key={`${model.model_name}-${getPricingRowKey(row)}`}
                  data-period-kind={row.periodKind ?? 'all'}
                  className={cn(
                    rowIndex < rows.length - 1 && 'plaza-pricing-table-subrow',
                    modelHasContextPricing &&
                      rowIndex < rows.length - 1 &&
                      'plaza-context-pricing-row'
                  )}
                >
                  {modelCell}
                  {Object.keys(row.prices).length === 0 ? (
                    <td colSpan={Math.max(1, priceColumns.length)}>
                      <ModelPriceCell
                        model={model}
                        currencyCodeOverride={getMarketplaceCurrencyLabel()}
                        options={{
                          selectedGroup: props.selectedGroup,
                          priceRate: props.priceRate,
                          usdExchangeRate: props.usdExchangeRate,
                          showRechargePrice: true,
                          tokenUnit: 'M',
                        }}
                        showExpression={false}
                      />
                    </td>
                  ) : (
                    priceColumns.map((column) => (
                      <td key={column.field}>
                        <PriceValue {...row.prices[column.field]} />
                      </td>
                    ))
                  )}
                </tr>
              )
            })
          })}
        </tbody>
      </table>
    </div>
  )
}

export function MarketplaceBillingPeriodSwitch(props: {
  period: MarketplaceBillingPeriod
  onChange: (period: MarketplaceBillingPeriod) => void
}) {
  const { t } = useTranslation()
  const { period } = props
  const setPeriod = props.onChange
  return (
    <div
      className='plaza-table-period-switch'
      role='group'
      aria-label={t('Billing period')}
    >
      <span>{t('Billing period')}</span>
      <Button
        type='button'
        variant='ghost'
        aria-pressed={period === 'off_peak'}
        onClick={() => setPeriod('off_peak')}
      >
        {t('Off-peak period')}
      </Button>
      <Button
        type='button'
        variant='ghost'
        aria-pressed={period === 'peak'}
        onClick={() => setPeriod('peak')}
      >
        {t('Peak period')}
      </Button>
    </div>
  )
}
