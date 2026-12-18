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
import { Share2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { IconBadge } from '@/components/ui/icon-badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { formatQuota } from '@/lib/format'

import type { UserWalletData } from '../types'

interface AffiliateRewardsCardProps {
  user: UserWalletData | null
  affiliateLink: string
  onTransfer: () => void
  complianceConfirmed?: boolean
  loading?: boolean
  embedded?: boolean
}

export function AffiliateRewardsCard({
  user,
  affiliateLink,
  onTransfer,
  complianceConfirmed = true,
  loading,
  embedded = false,
}: AffiliateRewardsCardProps) {
  const { t } = useTranslation()
  if (loading) {
    const loadingContent = (
      <div className='grid gap-4 px-3 py-3 sm:px-4 sm:py-4 lg:grid-cols-[minmax(220px,1fr)_minmax(220px,0.72fr)_minmax(320px,1.15fr)] lg:items-center'>
        <div>
          <Skeleton className='h-5 w-32' />
          <Skeleton className='mt-2 h-4 w-48' />
        </div>
        <Skeleton className='h-14 rounded-lg' />
        <Skeleton className='h-10 rounded-lg' />
      </div>
    )

    if (embedded) return loadingContent

    return (
      <Card data-card-hover='false' className='bg-muted/20 py-0'>
        <CardContent className='p-0'>{loadingContent}</CardContent>
      </Card>
    )
  }

  const hasRewards = (user?.aff_quota ?? 0) > 0

  const content = (
    <div className='grid gap-3 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4 lg:grid-cols-[minmax(200px,1fr)_minmax(180px,0.65fr)_minmax(280px,1fr)] lg:items-center'>
      <div className='flex min-w-0 items-center gap-2.5'>
        <IconBadge tone='chart-3'>
          <Share2 />
        </IconBadge>
        <div className='min-w-0'>
          <h3 className='truncate text-sm font-semibold'>
            {t('Referral Program')}
          </h3>
          <p className='text-muted-foreground line-clamp-2 text-xs'>
            {t(
              'Earn rewards when users join through your referral link. Transfer accumulated rewards to your balance anytime.'
            )}
          </p>
        </div>
      </div>

      <div className='grid grid-cols-3 gap-1.5 text-center'>
        {[
          [t('Pending'), formatQuota(user?.aff_quota ?? 0)],
          [t('Total Earned'), formatQuota(user?.aff_history_quota ?? 0)],
          [t('Invites'), String(user?.aff_count ?? 0)],
        ].map(([label, value]) => (
          <div key={label}>
            <div className='text-muted-foreground truncate text-[10px] font-medium tracking-wider uppercase'>
              {label}
            </div>
            <div className='mt-0.5 truncate text-sm font-semibold tabular-nums'>
              {value}
            </div>
          </div>
        ))}
      </div>

      <div className='flex items-center gap-2'>
        <Input
          value={affiliateLink}
          readOnly
          className='border-muted h-9 min-w-0 flex-1 bg-transparent font-mono text-xs dark:bg-transparent'
        />
        <CopyButton
          value={affiliateLink}
          variant='outline'
          className='size-9 shrink-0 bg-transparent hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent'
          iconClassName='size-4'
          tooltip={t('Copy referral link')}
          aria-label={t('Copy referral link')}
        />
        {hasRewards && (
          <Button
            onClick={onTransfer}
            disabled={!complianceConfirmed}
            className='h-9 shrink-0 px-3'
            size='sm'
          >
            {t('Transfer to Balance')}
          </Button>
        )}
      </div>
      {!complianceConfirmed ? (
        <p className='text-muted-foreground text-xs lg:col-span-3'>
          {t(
            'Referral reward transfer is disabled until the administrator confirms compliance terms.'
          )}
        </p>
      ) : null}
    </div>
  )

  if (embedded) return content

  return (
    <Card data-card-hover='false' className='bg-muted/20 py-0'>
      <CardContent className='p-0'>{content}</CardContent>
    </Card>
  )
}
