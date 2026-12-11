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
import { ArrowUpDown, Check } from 'lucide-react'
import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'

import { getSortLabels, MODEL_ORDER_SORTS, type SortOption } from '../constants'
import type { TokenUnit } from '../types'

interface PricingDisplayControlsProps {
  showRechargePrice: boolean
  onRechargePriceChange: (value: boolean) => void
  showRatios?: boolean
  onRatiosChange?: (value: boolean) => void
  tokenUnit: TokenUnit
  onTokenUnitChange: (value: TokenUnit) => void
  sortBy: string
  onSortChange: (value: string) => void
}

export function PricingDisplayControls(props: PricingDisplayControlsProps) {
  const { t } = useTranslation()
  const sortLabels = getSortLabels(t)
  const sortEntries = Object.entries(sortLabels)
  const sortGroups = [
    {
      id: 'order',
      entries: sortEntries.filter(([value]) => MODEL_ORDER_SORTS.has(value)),
    },
    {
      id: 'other',
      entries: sortEntries.filter(([value]) => !MODEL_ORDER_SORTS.has(value)),
    },
  ]

  return (
    <div className='flex min-w-0 flex-wrap items-center gap-2'>
      <div className='flex items-center gap-2 text-xs'>
        <Switch
          checked={props.showRechargePrice}
          onCheckedChange={(checked) => props.onRechargePriceChange(checked)}
          aria-label={t('Recharge')}
          className='data-checked:bg-emerald-500'
        />
        {t('Recharge')}
      </div>
      {props.onRatiosChange && (
        <div className='flex items-center gap-2 text-xs'>
          <Switch
            checked={props.showRatios ?? false}
            onCheckedChange={(checked) => props.onRatiosChange?.(checked)}
            aria-label={t('Ratio mode')}
            className='data-checked:bg-emerald-500'
          />
          {t('Ratio')}
        </div>
      )}
      <ToggleGroup
        value={[props.tokenUnit]}
        onValueChange={(values) => {
          if (values[0] === 'M' || values[0] === 'K') {
            props.onTokenUnitChange(values[0])
          }
        }}
        variant='outline'
        size='sm'
        aria-label={t('Token unit')}
      >
        <ToggleGroupItem value='M'>/1M</ToggleGroupItem>
        <ToggleGroupItem value='K'>/1K</ToggleGroupItem>
      </ToggleGroup>

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          render={
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='h-8 gap-1.5 px-3 text-xs'
            />
          }
        >
          <ArrowUpDown className='size-3.5' />
          <span>{sortLabels[props.sortBy as SortOption] || t('Sort')}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-44'>
          {sortGroups.map((group, index) => (
            <Fragment key={group.id}>
              {index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuGroup>
                {group.entries.map(([value, label]) => (
                  <DropdownMenuItem
                    key={value}
                    onClick={() => props.onSortChange(value)}
                    className='gap-2'
                  >
                    <Check
                      className={cn(
                        'size-4 shrink-0',
                        props.sortBy === value ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
