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

import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

type LabelledSwitchProps = Omit<ComponentProps<'button'>, 'onChange'> & {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export function LabelledSwitch({ checked, onCheckedChange, disabled, onClick, className, ...props }: LabelledSwitchProps) {
  return (
    <button
      {...props}
      type='button'
      role='switch'
      aria-checked={checked}
      disabled={disabled}
      onClick={(event) => {
        event.stopPropagation()
        onClick?.(event)
        if (!event.defaultPrevented) onCheckedChange(!checked)
      }}
      className={cn(`relative inline-flex h-[22px] w-[46px] shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 ${checked ? 'border-primary bg-background text-primary dark:bg-muted' : 'border-muted-foreground/70 bg-muted text-muted-foreground'}`, className)}
    >
      <span aria-hidden='true' style={{ fontSize: '8px', lineHeight: 1 }} className={`absolute w-[22px] text-center font-semibold ${checked ? 'left-[2px]' : 'right-[2px]'}`}>
        {checked ? 'ON' : 'OFF'}
      </span>
      <span
        aria-hidden='true'
        style={{
          top: '2px',
          left: checked ? 'calc(100% - 18px)' : '2px',
          width: '16px',
          height: '16px',
        }}
        className={`absolute box-border rounded-full shadow-sm transition-[left] motion-reduce:transition-none ${checked ? 'bg-primary' : 'bg-muted-foreground/70'}`}
      />
    </button>
  )
}
