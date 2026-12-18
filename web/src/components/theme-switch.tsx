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
import { Check, Moon, Sun } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useTheme } from '@/context/theme-provider'
import { cn } from '@/lib/utils'

export function ThemeSwitch({
  variant = 'menu',
}: {
  variant?: 'menu' | 'toggle'
} = {}) {
  const { t } = useTranslation()
  const { theme, resolvedTheme, setTheme } = useTheme()

  /* Update theme-color meta tag
   * when theme is updated */
  useEffect(() => {
    const themeColor = resolvedTheme === 'dark' ? '#020817' : '#fff'
    const metaThemeColor = document.querySelector("meta[name='theme-color']")
    if (metaThemeColor) metaThemeColor.setAttribute('content', themeColor)
  }, [resolvedTheme])

  if (variant === 'toggle') {
    const isDark = resolvedTheme === 'dark'
    return (
      <button
        type='button'
        role='switch'
        aria-checked={isDark}
        aria-label={t('Toggle theme')}
        title={isDark ? t('Light') : t('Dark')}
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
        className='hover:border-primary focus-visible:ring-ring/50 dark:hover:border-primary relative mx-1 h-[22px] w-[40px] shrink-0 cursor-pointer rounded-full border border-[#c2c2c4] bg-[rgba(142,150,170,0.14)] transition-colors duration-250 outline-none focus-visible:ring-2 max-md:hidden dark:border-[#3c3f44] dark:bg-[rgba(101,117,133,0.16)]'
      >
        <span
          aria-hidden='true'
          className='pointer-events-none absolute top-px left-px grid size-[18px] place-items-center rounded-full bg-white text-[#67676c] shadow-sm transition-transform duration-250 motion-reduce:transition-none dark:translate-x-[18px] dark:bg-black dark:text-[#dfdfd6]'
        >
          {isDark ? <Moon className='size-[12px]' /> : <Sun className='size-[12px]' />}
        </span>
      </button>
    )
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={<Button variant='ghost' size='icon' className='h-9 w-9' />}
      >
        <Sun className='size-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90' />
        <Moon className='absolute size-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0' />
        <span className='sr-only'>{t('Toggle theme')}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem onClick={() => setTheme('light')}>
          {t('Light')}{' '}
          <Check
            size={14}
            className={cn('ms-auto', theme !== 'light' && 'hidden')}
          />
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>
          {t('Dark')}
          <Check
            size={14}
            className={cn('ms-auto', theme !== 'dark' && 'hidden')}
          />
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}>
          {t('System')}
          <Check
            size={14}
            className={cn('ms-auto', theme !== 'system' && 'hidden')}
          />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
