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
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { useApiInfo } from '@/features/dashboard/hooks/use-status-data'
import type { ApiInfoItem } from '@/features/dashboard/types'
import { useStatus } from '@/hooks/use-status'
import { cn } from '@/lib/utils'

import { useApiKeys } from './api-keys-provider'

export function ApiKeysPrimaryButtons() {
  const { t } = useTranslation()
  const { setOpen } = useApiKeys()

  return (
    <Button size='lg' className='font-normal' onClick={() => setOpen('create')}>
      <Plus className='h-4 w-4' />
      {t('New Token')}
    </Button>
  )
}

export function ApiKeysAddresses() {
  const { t } = useTranslation()
  const { status, loading } = useStatus()
  const { items } = useApiInfo()
  const serverAddress =
    (typeof status?.server_address === 'string' &&
      status.server_address.trim()) ||
    ''
  const addresses = items.length
    ? items
    : [
        {
          url: serverAddress || window.location.origin,
          route: serverAddress ? t('Default API address') : t('Current domain'),
          description: '',
          color: 'blue',
        },
      ]

  return (
    <div className='flex min-w-0 flex-wrap items-center gap-2'>
      <div className='flex min-w-0 flex-1 flex-wrap items-center gap-1.5'>
        {addresses.map((address: ApiInfoItem) => (
          <div
            key={address.url}
            className={cn(
              'flex min-w-0 max-w-full items-center gap-1.5 rounded-lg border border-border/50 bg-muted/70 px-2.5 py-1 text-xs text-muted-foreground',
              loading && 'opacity-70'
            )}
          >
            <span className='text-muted-foreground shrink-0'>
              {address.route}
            </span>
            <code className='min-w-0 font-mono text-xs break-all select-text'>
              {address.url}
            </code>
            <CopyButton
              value={address.url}
              size='icon'
              tooltip={t('Copy API URL')}
              aria-label={`${t('Copy API URL')}: ${address.url}`}
              className='size-5 rounded-md'
              iconClassName='size-3 text-muted-foreground'
            />
          </div>
        ))}
      </div>
    </div>
  )
}
