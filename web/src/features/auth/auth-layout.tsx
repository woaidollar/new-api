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
import { Link } from '@tanstack/react-router'

import { LanguageSwitcher } from '@/components/language-switcher'
import { HeaderLogo } from '@/components/layout/components/header-logo'
import { ThemeSwitch } from '@/components/theme-switch'

type AuthLayoutProps = {
  children: React.ReactNode
  navigation?: React.ReactNode
}

export function AuthLayout({ children, navigation }: AuthLayoutProps) {
  return (
    <div className='auth-shell'>
      <header className='auth-header'>
        <Link
          to='/'
          className='auth-brand flex min-w-0 items-center gap-2 transition-opacity hover:opacity-80'
        >
          <h1>
            <HeaderLogo />
          </h1>
        </Link>
        <div className='auth-header-actions'>
          {navigation && <nav className='auth-navigation'>{navigation}</nav>}
          <LanguageSwitcher />
          <ThemeSwitch />
        </div>
      </header>
      <main className='auth-main'>
        <div className='auth-card'>{children}</div>
      </main>
    </div>
  )
}
