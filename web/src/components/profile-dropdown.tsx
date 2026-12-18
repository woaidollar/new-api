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
import { useNavigate } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  PiUserCircleLight as User,
  PiWalletLight as Wallet,
  PiGearSixLight as Settings,
  PiShieldCheckLight as ShieldCheck,
  PiSignOutLight as LogOut,
  PiCaretUpDownLight as ChevronsUpDown,
} from 'react-icons/pi'

import { SignOutDialog } from '@/components/sign-out-dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import useDialogState from '@/hooks/use-dialog'
import { useIsSidebarModuleVisible } from '@/hooks/use-sidebar-config'
import { useUserDisplay } from '@/hooks/use-user-display'
import { getUserAvatarFallback, getUserAvatarStyle } from '@/lib/avatar'
import { ROLE } from '@/lib/roles'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

const avatarFallbackClassName = 'font-semibold text-white'

type ProfileDropdownProps = {
  variant?: 'avatar' | 'sidebar'
  compact?: boolean
  onNavigate?: () => void
}

export function ProfileDropdown(props: ProfileDropdownProps = {}) {
  const sidebar = props.variant === 'sidebar'
  const nameClassName = sidebar
    ? 'text-muted-foreground truncate text-[13px] font-normal'
    : 'text-foreground truncate text-sm font-medium'
  const detailClassName = sidebar
    ? 'text-muted-foreground/90 text-[11px] font-normal'
    : 'text-muted-foreground text-xs'
  const itemClassName = sidebar ? 'text-muted-foreground text-xs font-normal' : undefined
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [open, setOpen] = useDialogState()
  const user = useAuthStore((state) => state.auth.user)
  const { displayName, roleLabel } = useUserDisplay(user)
  const isSuperAdmin = user?.role === ROLE.SUPER_ADMIN
  const isWalletVisible = useIsSidebarModuleVisible('/wallet')
  const isSecurityVisible = useIsSidebarModuleVisible('/security')
  const avatarName = user?.username || displayName
  const avatarFallback = getUserAvatarFallback(avatarName)
  const avatarFallbackStyle = useMemo(
    () => getUserAvatarStyle(avatarName),
    [avatarName]
  )

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          aria-label={`${t('Profile')}: ${displayName}`}
          render={
            <Button
              variant='ghost'
              className={cn(
                'relative p-0',
                sidebar
                  ? 'workspace-account-trigger h-12 w-full gap-3 rounded-lg px-2 text-start'
                  : 'size-6',
                sidebar && props.compact && 'justify-center px-0'
              )}
            />
          }
        >
          <Avatar className={sidebar ? 'size-9 shrink-0' : 'size-6'}>
            <AvatarFallback
              className={`${avatarFallbackClassName} text-[11px]`}
              style={avatarFallbackStyle}
            >
              {avatarFallback}
            </AvatarFallback>
          </Avatar>
          {sidebar && !props.compact && (
            <>
              <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                <span className={nameClassName}>{displayName}</span>
                <span className={cn(detailClassName, 'truncate')}>
                  {roleLabel}
                </span>
              </span>
              <ChevronsUpDown
                className='text-muted-foreground size-4 shrink-0'
                aria-hidden='true'
              />
            </>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align={sidebar ? 'start' : 'end'}
          side={sidebar ? 'top' : 'bottom'}
          sideOffset={8}
          className='w-56'
        >
          <div className='flex items-center gap-2 px-1.5 py-1.5'>
            <Avatar className='size-8'>
              <AvatarFallback
                className={`${avatarFallbackClassName} text-xs`}
                style={avatarFallbackStyle}
              >
                {avatarFallback}
              </AvatarFallback>
            </Avatar>
            <div className='flex flex-1 flex-col gap-0.5 overflow-hidden'>
              <p className={nameClassName}>{displayName}</p>
              <div className={cn('flex items-center gap-1.5', detailClassName)}>
                <span>{roleLabel}</span>
                {user?.group && (
                  <>
                    <span>·</span>
                    <span className='truncate'>{String(user.group)}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            className={itemClassName}
            onClick={() => {
              props.onNavigate?.()
              void navigate({ to: '/profile' })
            }}
          >
            <User className='size-4' />
            {t('Profile')}
          </DropdownMenuItem>

          {isSecurityVisible && (
            <DropdownMenuItem
              className={itemClassName}
              onClick={() => {
                props.onNavigate?.()
                void navigate({ to: '/security' })
              }}
            >
              <ShieldCheck className='size-4' />
              {t('Security & Access')}
            </DropdownMenuItem>
          )}

          {isWalletVisible && (
            <DropdownMenuItem
              className={itemClassName}
              onClick={() => {
                props.onNavigate?.()
                void navigate({ to: '/wallet' })
              }}
            >
              <Wallet className='size-4' />
              {t('Wallet')}
            </DropdownMenuItem>
          )}

          {isSuperAdmin && (
            <DropdownMenuItem
              className={itemClassName}
              onClick={() => {
                props.onNavigate?.()
                void navigate({
                  to: '/system-settings/site/$section',
                  params: { section: 'system-info' },
                })
              }}
            >
              <Settings className='size-4' />
              {t('System Settings')}
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant='destructive'
            className={sidebar ? 'text-xs font-normal' : undefined}
            onClick={() => setOpen(true)}
          >
            <LogOut className='size-4' />
            {t('Sign out')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutDialog open={!!open} onOpenChange={setOpen} />
    </>
  )
}
