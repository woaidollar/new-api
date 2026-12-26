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
import { ArrowUpRight, Clock3 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'
import { getLobeIcon } from '@/lib/lobe-icon'

import { useBillingTime } from '../hooks/use-billing-time'
import { formatBillingCondition } from '../lib/billing-expression/condition-display'
import { getMarketplaceCurrencyLabel } from '../lib/marketplace-currency'
import {
  getMarketplacePricingRows,
  tierPeriodLabel,
  type MarketplacePricingRow,
  type MarketplacePriceValue,
} from '../lib/marketplace-prices'
import type { PricingModel } from '../types'
import { ModelPriceCell } from './model-price-cell'

type MarketplacePricingCardProps = {
  model: PricingModel
  selectedGroup: string
  groupRatio: number
  priceRate: number
  usdExchangeRate: number
  onModelClick: (name: string) => void
}

function TimePricingBadge({
  rows,
  index,
  onSelect,
}: {
  rows: MarketplacePricingRow[]
  index: number
  onSelect: (value: number | null) => void
}) {
  const { t, i18n } = useTranslation()
  const active = rows[index]
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        render={
          <Button
            variant='outline'
            size='sm'
            className='h-6 gap-1 rounded-full px-2 text-xs font-normal'
          />
        }
      >
        <Clock3 aria-hidden className='size-3' />{' '}
        {active.isCurrentPeriod
          ? t('Time pricing')
          : tierPeriodLabel(active.periodLabel, t)}
      </PopoverTrigger>
      <PopoverContent
        side='top'
        className='bg-foreground text-background max-w-[90vw] gap-2 text-xs'
      >
        {rows.map((row, value) => (
          <Button
            key={row.periodCondition ?? row.periodLabel}
            variant='ghost'
            className='aria-pressed:bg-background/15 grid h-auto w-full justify-items-start gap-1 px-2 py-1 text-start text-xs font-normal wrap-anywhere whitespace-normal'
            aria-pressed={value === index}
            onClick={() => onSelect(row.isCurrentPeriod ? null : value)}
          >
            <span className='font-medium'>
              {tierPeriodLabel(row.periodLabel, t)}
              {row.periodMultiplier !== undefined &&
                ` ×${Number(row.periodMultiplier.toPrecision(4))}`}
              {row.isCurrentPeriod && ` · ${t('Current period price')}`}
            </span>
            {row.periodCondition && (
              <span>
                {formatBillingCondition(
                  row.periodCondition,
                  t,
                  i18n.language
                ) ?? row.periodCondition}
              </span>
            )}
          </Button>
        ))}
      </PopoverContent>
    </Popover>
  )
}

function PriceAmount({ price }: { price: MarketplacePriceValue }) {
  const { t } = useTranslation()
  return (
    <>
      <span className='plaza-card-amount'>
        {price.isFree ? t('No charge') : price.groupPrice}
      </span>
      {!price.isFree && (
        <del>
          {t('Official')} {price.benchmarkPrice}
        </del>
      )}
    </>
  )
}

function CardPrices({ prices }: { prices: MarketplacePricingRow['prices'] }) {
  const { t } = useTranslation()
  const main = [
    [t('Input'), prices.inputPrice],
    [t('Output'), prices.outputPrice],
    [t('Cache Read'), prices.cacheReadPrice],
    [t('Price per request'), prices.requestPrice],
    [t('Price per image'), prices.imagePrice],
  ] as const
  const writes = [
    prices.cacheCreatePrice,
    prices.cacheCreate1hPrice,
    prices.cacheCreate12hPrice,
  ].filter((price): price is MarketplacePriceValue => Boolean(price))
  let unit = t('1M tokens')
  if (prices.requestPrice) unit = t('request')
  if (prices.imagePrice) unit = t('image')
  const currency = getMarketplaceCurrencyLabel()
  return (
    <>
      <dl className='plaza-card-prices'>
        {main.map(
          ([label, price]) =>
            price && (
              <div key={price.field}>
                <dt>{label}</dt>
                <dd>
                  <PriceAmount price={price} />
                </dd>
              </div>
            )
        )}
      </dl>
      <p className='plaza-card-unit'>
        {currency === 'Tokens' ? 'USD' : currency} / {unit}
      </p>
      {writes.length > 0 && (
        <dl className='plaza-card-cache'>
          {writes.map((price) => (
            <div key={price.field}>
              <dt>
                {price.shortLabel ? t(price.shortLabel) : t('Cache write')}
              </dt>
              <dd>
                <PriceAmount price={price} />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </>
  )
}

export function MarketplacePricingCard(props: MarketplacePricingCardProps) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const model = props.model
  const [selected, setSelected] = useState<number | null>(null)
  const time = useBillingTime(model.billing_expr)
  const rows = getMarketplacePricingRows(
    model,
    props.groupRatio,
    props.priceRate,
    props.usdExchangeRate,
    'all',
    time === undefined ? undefined : new Date(time)
  )
  const current = rows.findIndex((row) => row.isCurrentPeriod)
  const index =
    selected !== null && rows[selected] ? selected : Math.max(0, current)
  const row = rows[index]
  const icon = model.vendor_icon ? getLobeIcon(model.vendor_icon, 18) : null
  let selectorLabel = t('Tier')
  if (row.isContextPricing) selectorLabel = t('Context length')
  if (row.isTimePricing) selectorLabel = t('Billing period')
  const options = rows.map((item, value) => {
    const conditions = item.contextConditions
      ?.map(({ op, value }) => {
        const operators = { '<=': '≤', '>=': '≥', '<': '<', '>': '>' }
        return `${operators[op]} ${formatNumber(value, locale)}`
      })
      .join(' · ')
    const parts = []
    if (item.isTimePricing) parts.push(tierPeriodLabel(item.periodLabel, t))
    if (conditions) parts.push(`${conditions} ${t('tokens')}`)
    if (!parts.length) {
      parts.push(item.periodLabel || `${t('Tier')} ${value + 1}`)
    }
    if (value === current && !item.isTimePricing) {
      parts.push(t('Current period price'))
    }
    return { value, label: parts.join(' · ') }
  })
  return (
    <article className='plaza-price-card' aria-label={model.model_name}>
      <header>
        {icon && <span className='plaza-card-logo'>{icon}</span>}
        <h3 className='min-w-0 wrap-anywhere'>{model.model_name}</h3>
        {row.isTimePricing && (
          <TimePricingBadge rows={rows} index={index} onSelect={setSelected} />
        )}
        <CopyButton
          value={model.model_name}
          tooltip={t('Copy model ID')}
          aria-label={`${t('Copy')} ${model.model_name}`}
          className='text-muted-foreground ms-auto size-7'
          iconClassName='size-3.5 stroke-[1.5]'
        />
      </header>
      {rows.length > 1 && (
        <div className='plaza-card-tier'>
          <Select items={options} value={index} onValueChange={setSelected}>
            <SelectTrigger
              aria-label={`${selectorLabel} · ${model.model_name}`}
              className='plaza-tier-trigger text-foreground w-full rounded-md data-[size=default]:h-10'
            >
              <span className='plaza-tier-label'>{selectorLabel}</span>
              <span className='plaza-tier-value'>
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                {options.map((option) => (
                  <SelectItem
                    value={option.value}
                    key={option.value}
                    className='font-mono text-sm *:data-[slot=select-item-text]:whitespace-normal'
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      )}
      {Object.keys(row.prices).length > 0 ? (
        <CardPrices prices={row.prices} />
      ) : (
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
      )}
      <footer>
        <Button
          variant='ghost'
          className='text-muted-foreground h-10 w-full justify-between px-2 text-xs font-normal'
          onClick={() => props.onModelClick(model.model_name)}
        >
          {rows.length > 1 && !row.isTimePricing
            ? t('View all {{count}} tiers', { count: rows.length })
            : t('Price details')}
          <ArrowUpRight aria-hidden />
        </Button>
      </footer>
    </article>
  )
}
