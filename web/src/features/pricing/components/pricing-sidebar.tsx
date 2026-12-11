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
import { ChevronDown, RotateCcw } from 'lucide-react'
import {
  memo,
  useMemo,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { useGroupLabel } from '@/hooks/use-group-label'
import { getLobeIcon } from '@/lib/lobe-icon'
import { cn } from '@/lib/utils'

import {
  ENDPOINT_TYPES,
  FILTER_ALL,
  QUOTA_TYPES,
  getEndpointTypeLabels,
  getQuotaTypeLabels,
} from '../constants'
import { getModelQuotaType, parseTags } from '../lib/filters'
import { getModelTagLabel, isDeprecatedModelTag } from '../lib/model-tag-label'
import type { PricingModel, PricingVendor } from '../types'

type FilterOption = {
  value: string
  label: string
  count?: number
  suffix?: string
  icon?: ReactNode
  priority?: number
}

type FilterSectionProps = {
  title: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}

export interface PricingSidebarProps {
  quotaTypeFilter: string
  endpointTypeFilter: string
  vendorFilter: string
  groupFilter: string
  tagFilter: string
  onQuotaTypeChange: (value: string) => void
  onEndpointTypeChange: (value: string) => void
  onVendorChange: (value: string) => void
  onGroupChange: (value: string) => void
  onTagChange: (value: string) => void
  vendors: PricingVendor[]
  groups: string[]
  groupRatios?: Record<string, number>
  tags: string[]
  models: PricingModel[]
  hasActiveFilters: boolean
  onClearFilters: () => void
  className?: string
}

function formatGroupRatio(ratio: number | undefined): string | undefined {
  if (ratio == null) return undefined
  const formatted = Number.isInteger(ratio)
    ? ratio.toString()
    : ratio.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')
  return `x${formatted}`
}

function FilterChip(props: {
  option: FilterOption
  active: boolean
  onClick: () => void
}) {
  return (
    <Button
      type='button'
      variant={props.active ? 'secondary' : 'outline'}
      size='sm'
      onClick={props.onClick}
      aria-pressed={props.active}
      data-filter-value={props.option.value}
      className='pricing-filter-chip h-auto max-w-full min-w-0 justify-start gap-1.5 rounded-lg px-2 py-1.5 text-xs font-normal shadow-none'
      title={props.option.label}
    >
      {props.option.icon && (
        <span className='shrink-0'>{props.option.icon}</span>
      )}
      <span className='min-w-0 [overflow-wrap:anywhere] whitespace-normal'>
        {props.option.label}
      </span>
      {(props.option.suffix || props.option.count != null) && (
        <span className='text-muted-foreground shrink-0 text-xs font-normal'>
          {props.option.suffix ?? props.option.count}
        </span>
      )}
    </Button>
  )
}

function FilterSection(props: FilterSectionProps) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const [overflowing, setOverflowing] = useState(false)
  const optionsRef = useRef<HTMLDivElement>(null)
  const [optionOrder, setOptionOrder] = useState<string[]>([])
  const orderedOptions = useMemo(() => {
    const positions = new Map(optionOrder.map((value, index) => [value, index]))
    return [...props.options].sort(
      (a, b) =>
        (positions.get(a.value) ?? optionOrder.length) -
        (positions.get(b.value) ?? optionOrder.length)
    )
  }, [props.options, optionOrder])

  useEffect(() => {
    const element = optionsRef.current
    if (!element) return
    let disposed = false
    const updateLayout = () => {
      if (disposed) return
      setOverflowing(element.scrollHeight > 180)
      const availableWidth = element.clientWidth
      if (!availableWidth) return
      const widths = new Map<string, number>()
      element
        .querySelectorAll<HTMLButtonElement>('button[data-filter-value]')
        .forEach((button) => {
          widths.set(
            button.dataset.filterValue ?? '',
            button.getBoundingClientRect().width
          )
        })
      const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 8
      const remaining = props.options.map((option) => ({
        value: option.value,
        priority: option.priority,
        width: widths.get(option.value) ?? availableWidth,
      }))
      const order: string[] = []
      // Keep each row's leading option, then fill its spare space with the
      // widest remaining label that fits at its original font size.
      while (remaining.length) {
        const first = remaining.shift()
        if (!first) break
        order.push(first.value)
        let space = availableWidth - first.width
        let rowCount = 1
        const priorityRow = first.priority != null
        while (remaining.length) {
          if (priorityRow && rowCount >= 2) break
          let best = -1
          // Pair priority vendors by width within their leading group.
          // Ordinary vendors cannot move ahead of a priority vendor.
          for (let index = 0; index < remaining.length; index++) {
            if (priorityRow && remaining[index].priority == null) continue
            if (
              remaining[index].width + gap <= space &&
              (best === -1 || remaining[index].width > remaining[best].width)
            ) {
              best = index
            }
          }
          if (best === -1) break
          const [next] = remaining.splice(best, 1)
          order.push(next.value)
          space -= next.width + gap
          rowCount++
        }
      }
      setOptionOrder((previous) =>
        previous.length === order.length &&
        previous.every((value, index) => value === order[index])
          ? previous
          : order
      )
    }
    const observer = new ResizeObserver(updateLayout)
    updateLayout()
    observer.observe(element)
    element
      .querySelectorAll('button')
      .forEach((button) => observer.observe(button))
    void document.fonts.ready.then(updateLayout)
    return () => {
      disposed = true
      observer.disconnect()
    }
  }, [props.options])

  return (
    <section className='pricing-filter-section border-b py-4 last:border-b-0 last:pb-0'>
      <div className='mb-3 flex items-center justify-between gap-2'>
        <h3 className='text-sm font-normal'>{props.title}</h3>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          className='text-muted-foreground size-6'
          aria-label={`${t('Reset')} · ${props.title}`}
          title={`${t('Reset')} · ${props.title}`}
          onClick={() => props.onChange(FILTER_ALL)}
        >
          <RotateCcw aria-hidden className='size-3.5' />
        </Button>
      </div>
      <div
        className={cn(
          'pricing-filter-options',
          overflowing && !expanded && 'pricing-filter-options-collapsed'
        )}
      >
        <div
          ref={optionsRef}
          className='flex flex-wrap items-start gap-2'
          role='group'
          aria-label={props.title}
        >
          {orderedOptions.map((option) => (
            <FilterChip
              key={option.value}
              option={option}
              active={props.value === option.value}
              onClick={() =>
                props.onChange(
                  props.value === option.value ? FILTER_ALL : option.value
                )
              }
            />
          ))}
        </div>
      </div>
      {overflowing && (
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='text-muted-foreground mt-1 h-7 w-full text-xs font-normal'
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <ChevronDown
            aria-hidden
            className={cn('size-3.5', expanded && 'rotate-180')}
          />
          {t(expanded ? 'Collapse options' : 'Expand more')}
        </Button>
      )}
    </section>
  )
}

export const PricingSidebar = memo(function PricingSidebar(
  props: PricingSidebarProps
) {
  const { t, i18n } = useTranslation()
  const groupLabel = useGroupLabel()
  const counts = useMemo(() => {
    const vendors = new Map<string, number>()
    const tags = new Map<string, number>()
    const endpoints = new Map<string, number>()
    const quotas = { token: 0, request: 0, task: 0 }
    for (const model of props.models) {
      if (model.vendor_name) {
        vendors.set(
          model.vendor_name,
          (vendors.get(model.vendor_name) ?? 0) + 1
        )
      }
      for (const tag of new Set(
        parseTags(model.tags)
          .filter((tag) => !isDeprecatedModelTag(tag))
          .map((tag) => tag.toLowerCase())
      )) {
        tags.set(tag, (tags.get(tag) ?? 0) + 1)
      }
      for (const endpoint of new Set(model.supported_endpoint_types ?? [])) {
        endpoints.set(endpoint, (endpoints.get(endpoint) ?? 0) + 1)
      }
      const quotaType = getModelQuotaType(model)
      if (quotaType) quotas[quotaType]++
    }
    return { vendors, tags, endpoints, quotas }
  }, [props.models])
  const quotaTypeLabels = getQuotaTypeLabels(t)
  const endpointTypeLabels = getEndpointTypeLabels(t)

  const vendorPriority = ['anthropic', 'openai', 'google', 'xai', 'meta']
  const vendorOptions: FilterOption[] = props.vendors
    .map((vendor) => ({
      value: vendor.name,
      priority: vendorPriority.includes(vendor.name.trim().toLowerCase())
        ? vendorPriority.indexOf(vendor.name.trim().toLowerCase())
        : undefined,
      label: vendor.name,
      count: counts.vendors.get(vendor.name) ?? 0,
      icon: vendor.icon ? getLobeIcon(vendor.icon, 14) : undefined,
    }))
    .filter((vendor) => vendor.count > 0)
    .sort(
      (a, b) =>
        (a.priority ?? vendorPriority.length) -
        (b.priority ?? vendorPriority.length)
    )

  const groupOptions: FilterOption[] = props.groups.map((group) => ({
    value: group,
    label: groupLabel(group),
    suffix: formatGroupRatio(props.groupRatios?.[group]),
  }))

  const quotaOptions: FilterOption[] = [
    {
      value: QUOTA_TYPES.TOKEN,
      label: quotaTypeLabels[QUOTA_TYPES.TOKEN],
      count: counts.quotas.token,
    },
    {
      value: QUOTA_TYPES.REQUEST,
      label: quotaTypeLabels[QUOTA_TYPES.REQUEST],
      count: counts.quotas.request,
    },
    {
      value: QUOTA_TYPES.TASK,
      label: quotaTypeLabels[QUOTA_TYPES.TASK],
      count: counts.quotas.task,
    },
  ]

  const tagOptions: FilterOption[] = props.tags
    .filter((tag) => !isDeprecatedModelTag(tag))
    .map((tag) => ({
      value: tag,
      label: getModelTagLabel(tag, i18n.resolvedLanguage || i18n.language, t),
      count: counts.tags.get(tag.toLowerCase()) ?? 0,
    }))

  const endpointOptions: FilterOption[] = Object.entries(endpointTypeLabels)
    .filter(([value]) => value !== ENDPOINT_TYPES.ALL)
    .map(([value, label]) => ({
      value,
      label,
      count: counts.endpoints.get(value) ?? 0,
    }))

  return (
    <aside
      className={cn(
        'pricing-filters bg-card rounded-xl border p-4',
        props.className
      )}
    >
      <div className='flex items-center justify-between gap-2 border-b pb-4'>
        <div>
          <h2 className='text-sm font-normal'>{t('Filter')}</h2>
        </div>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          onClick={props.onClearFilters}
          disabled={!props.hasActiveFilters}
          className='text-muted-foreground h-7 gap-1.5 px-2 text-xs font-normal'
        >
          <RotateCcw className='size-3.5' />
          {t('Reset')}
        </Button>
      </div>

      <div className='space-y-1'>
        <FilterSection
          title={t('Vendor')}
          value={props.vendorFilter}
          options={vendorOptions}
          onChange={props.onVendorChange}
        />
        <FilterSection
          title={t('Available token groups')}
          value={props.groupFilter}
          options={groupOptions}
          onChange={props.onGroupChange}
        />
        <FilterSection
          title={t('Tags')}
          value={props.tagFilter}
          options={tagOptions}
          onChange={props.onTagChange}
        />
        <FilterSection
          title={t('Pricing Type')}
          value={props.quotaTypeFilter}
          options={quotaOptions}
          onChange={props.onQuotaTypeChange}
        />
        <FilterSection
          title={t('Endpoint Type')}
          value={props.endpointTypeFilter}
          options={endpointOptions}
          onChange={props.onEndpointTypeChange}
        />
      </div>
    </aside>
  )
})
