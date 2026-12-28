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
import { LayoutGrid } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import type { PricingVendor } from '@/features/pricing/types'
import { getLobeIcon } from '@/lib/lobe-icon'

type ApiKeyVendorBarProps = {
  vendors: PricingVendor[]
  value: number | null
  onChange: (id: number | null) => void
}

export function ApiKeyVendorBar(props: ApiKeyVendorBarProps) {
  const { t } = useTranslation()
  const choices = [
    { id: null, name: t('All model vendors'), icon: '' },
    ...props.vendors,
  ]
  return (
    <fieldset className='@container min-w-0'>
      <legend className='text-foreground/85 mb-2 text-[13px]'>
        {t('Model vendor')}
        <span className='text-muted-foreground ms-2 text-xs'>
          {t('Optional')}
        </span>
      </legend>
      <div className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2 @min-[480px]:flex @min-[480px]:flex-wrap'>
        {choices.map((vendor) => (
          <Button
            key={vendor.id ?? 'all'}
            type='button'
            variant='outline'
            aria-pressed={props.value === vendor.id}
            onClick={() => props.onChange(vendor.id)}
            className='aria-pressed:border-primary aria-pressed:ring-primary h-auto min-h-9 max-w-full min-w-0 gap-1.5 bg-transparent px-2.5 py-1.5 text-[13px] font-normal whitespace-normal shadow-none first:col-span-full aria-pressed:ring-1 aria-pressed:ring-inset dark:bg-transparent'
          >
            <span
              aria-hidden='true'
              className='flex size-4 shrink-0 items-center justify-center'
            >
              {vendor.id === null ? (
                <LayoutGrid />
              ) : (
                getLobeIcon(vendor.icon || vendor.name, 16)
              )}
            </span>
            <span className='min-w-0 [overflow-wrap:anywhere]'>
              {vendor.name}
            </span>
          </Button>
        ))}
      </div>
    </fieldset>
  )
}
