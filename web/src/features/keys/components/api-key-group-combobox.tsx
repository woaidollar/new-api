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
import { ChevronsUpDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { getMarketplacePriceAmounts } from '@/features/pricing/lib/marketplace-prices'
import { useMediaQuery } from '@/hooks'
import { cn } from '@/lib/utils'

import {
  AUTO_GROUP_FRAME_CLASS_NAME,
  AutoGroupFlowBorder,
  GroupRatioBadge,
} from './auto-group-visuals'

export type ApiKeyGroupOption = {
  value: string
  label: string
  desc?: string
  ratio?: number | string
}

type ApiKeyGroupComboboxProps = {
  options: ApiKeyGroupOption[]
  value?: string
  onValueChange: (value: string) => void
  placeholder?: string
  priceRate?: number
  benchmarkRate?: number
  disabled?: boolean
}

export function ApiKeyGroupCombobox({
  options,
  value,
  onValueChange,
  placeholder,
  priceRate,
  benchmarkRate,
  disabled,
}: ApiKeyGroupComboboxProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const shouldReduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const selectedOption = options.find((option) => option.value === value)
  const isAutoSelected = selectedOption?.value === 'auto'

  const filteredOptions = useMemo(() => {
    const search = searchValue.trim().toLowerCase()
    if (!search) return options

    return options.filter((option) => {
      const ratioText = String(option.ratio ?? '').toLowerCase()
      return (
        option.value.toLowerCase().includes(search) ||
        option.label.toLowerCase().includes(search) ||
        option.desc?.toLowerCase().includes(search) ||
        ratioText.includes(search)
      )
    })
  }, [options, searchValue])

  const handleSelect = (selectedValue: string) => {
    onValueChange(selectedValue)
    setOpen(false)
    setSearchValue('')
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type='button'
            variant='outline'
            role='combobox'
            aria-expanded={open}
            data-auto-group-effect={isAutoSelected ? 'trigger' : undefined}
            disabled={disabled}
            className={cn(
              'border-input bg-background hover:bg-muted/40 data-popup-open:border-ring data-popup-open:ring-ring/20 relative h-auto min-h-8 w-full justify-between gap-2 rounded-lg px-2.5 py-1.5 text-start shadow-none data-popup-open:ring-1',
              isAutoSelected &&
                cn(
                  AUTO_GROUP_FRAME_CLASS_NAME,
                  'hover:border-primary/55 data-popup-open:border-primary/55 data-popup-open:ring-primary/20'
                )
            )}
          />
        }
      >
        {isAutoSelected && (
          <AutoGroupFlowBorder shouldReduceMotion={shouldReduceMotion} />
        )}
        <span
          className={cn(
            'min-w-0 text-[13px] font-normal leading-5 [overflow-wrap:anywhere] whitespace-normal',
            !selectedOption && 'text-muted-foreground'
          )}
        >
          {selectedOption?.label || placeholder || t('Select a group')}
        </span>
        <ChevronsUpDown
          aria-hidden='true'
          className='size-4 shrink-0 opacity-50'
        />
      </PopoverTrigger>
      <PopoverContent
        className='data-closed:zoom-out-100 data-open:zoom-in-100 data-[side=bottom]:slide-in-from-top-0 data-[side=left]:slide-in-from-right-0 data-[side=right]:slide-in-from-left-0 data-[side=top]:slide-in-from-bottom-0 w-[var(--anchor-width)] overflow-hidden rounded-xl p-0 shadow-lg data-closed:duration-75 data-open:duration-100'
        onWheel={(event) => event.stopPropagation()}
        onTouchMove={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <Command
          shouldFilter={false}
          className='p-0 [&_[data-slot=command-input-wrapper]]:p-2 [&_[data-slot=command-input-wrapper]]:pb-0'
        >
          <CommandInput
            className='text-[13px] font-normal'
            placeholder={t('Search...')}
            value={searchValue}
            onValueChange={setSearchValue}
          />
          <CommandList className='max-h-[min(360px,45dvh,calc(var(--available-height,100dvh)-3rem))]'>
            <CommandEmpty>{t('No group found.')}</CommandEmpty>
            <CommandGroup className='[&_[cmdk-group-items]]:divide-border p-0 [&_[cmdk-group-items]]:divide-y [&_[cmdk-group-items]]:divide-dashed'>
              {filteredOptions.map((option) => {
                const isAutoOption = option.value === 'auto'
                const comparison =
                  !isAutoOption &&
                  typeof option.ratio === 'number' &&
                  Number.isFinite(option.ratio) &&
                  option.ratio >= 0 &&
                  priceRate &&
                  benchmarkRate
                    ? getMarketplacePriceAmounts(
                        1,
                        option.ratio,
                        priceRate,
                        benchmarkRate
                      )
                    : undefined

                return (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    data-auto-group-effect={isAutoOption ? 'option' : undefined}
                    onSelect={() => handleSelect(option.value)}
                    className={cn(
                      'data-[selected=true]:bg-muted items-start rounded-none px-3 py-3 transition-colors [&>svg:last-child]:hidden',
                      isAutoOption &&
                        cn(
                          AUTO_GROUP_FRAME_CLASS_NAME,
                          'border-primary/35 data-[selected=true]:border-primary/55'
                        )
                    )}
                  >
                    {isAutoOption && (
                      <AutoGroupFlowBorder
                        shouldReduceMotion={shouldReduceMotion}
                      />
                    )}
                    <span className='min-w-0 flex-1'>
                      <span className='flex flex-wrap items-center gap-x-3 gap-y-1.5'>
                        <span className='text-foreground min-w-0 text-[13px] font-medium [overflow-wrap:anywhere] whitespace-normal'>
                          {option.label}
                        </span>
                        <span className='ml-auto flex max-w-full flex-wrap items-center justify-end gap-x-1.5 gap-y-1 text-xs tabular-nums'>
                          <GroupRatioBadge
                            ratio={option.ratio}
                            isAuto={isAutoOption}
                            shouldReduceMotion={shouldReduceMotion}
                          />
                          {comparison && (
                            <>
                              <span aria-hidden='true' className='text-border'>
                                丨
                              </span>
                              <span className='text-muted-foreground whitespace-nowrap'>
                                {t('Approx.')}{' '}
                                <b className='text-foreground font-medium'>
                                  {t('{{discount}}折', {
                                    discount: (
                                      comparison.groupPrice * 10
                                    ).toFixed(1),
                                    percent: (
                                      comparison.groupPrice * 100
                                    ).toFixed(0),
                                  })}
                                </b>
                              </span>
                              {Math.round(comparison.savingsPercent) > 0 && (
                                <>
                                  <span
                                    aria-hidden='true'
                                    className='text-border'
                                  >
                                    丨
                                  </span>
                                  <span className='font-medium whitespace-nowrap text-emerald-700 dark:text-emerald-400'>
                                    {t('Group savings')}{' '}
                                    {Math.round(comparison.savingsPercent)}%
                                  </span>
                                </>
                              )}
                            </>
                          )}
                        </span>
                      </span>
                      {option.desc && option.desc !== option.label && (
                        <span className='text-muted-foreground mt-1 block text-xs leading-relaxed [overflow-wrap:anywhere] whitespace-normal'>
                          {option.desc}
                        </span>
                      )}
                    </span>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
