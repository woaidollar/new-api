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

import { Dialog } from '@/components/dialog'
import { cn } from '@/lib/utils'

export function ModelDialog({
  contentClassName,
  bodyClassName,
  footerClassName,
  ...props
}: ComponentProps<typeof Dialog>) {
  return (
    <Dialog
      {...props}
      contentClassName={cn('gap-3 p-4 sm:p-5', contentClassName)}
      headerClassName='gap-1 pr-7'
      titleClassName='text-sm leading-5 font-normal'
      descriptionClassName='text-xs font-normal'
      bodyClassName={cn(
        'grid gap-3 text-xs font-normal [&_label]:text-xs [&_label]:font-normal [&_button]:text-xs [&_button]:font-normal [&_input]:text-xs [&_input]:font-normal',
        bodyClassName
      )}
      footerClassName={cn(
        'p-3 sm:-mx-5 sm:-mb-5 sm:px-5 sm:py-3 [&_button]:text-xs [&_button]:font-normal',
        footerClassName
      )}
    />
  )
}
