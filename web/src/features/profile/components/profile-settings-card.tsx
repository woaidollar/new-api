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
import { useTranslation } from 'react-i18next'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import type { UserProfile } from '../types'
import { NotificationTab } from './tabs/notification-tab'

// ============================================================================
// Profile Settings Card Component
// ============================================================================

interface ProfileSettingsCardProps {
  profile: UserProfile | null
  loading: boolean
  onProfileUpdate: () => void
  quotaRemindEnabled: boolean
  quotaRemindThreshold: number
}

export function ProfileSettingsCard({
  profile,
  loading,
  onProfileUpdate,
  quotaRemindEnabled,
  quotaRemindThreshold,
}: ProfileSettingsCardProps) {
  const { t } = useTranslation()

  return (
    <Card
      style={{
        fontFamily:
          '"Public Sans Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
      data-card-hover='false'
      className='account-settings-panel gap-0 overflow-hidden py-0 dark:bg-transparent'
    >
      <CardHeader className='bg-card gap-1 border-b p-4'>
        <div>
          <h1 className='text-foreground text-base font-semibold'>
            {t('Settings')}
          </h1>
          <p className='text-muted-foreground mt-1 text-xs'>
            {t('Settings & Preferences')}
          </p>
        </div>
      </CardHeader>
      <CardContent className='p-4 sm:p-6'>
        {loading ? (
          <div className='space-y-4'>
            {['notifications', 'threshold', 'preferences'].map((key) => (
              <Skeleton key={key} className='h-20 w-full' />
            ))}
          </div>
        ) : (
          <NotificationTab
            profile={profile}
            onUpdate={onProfileUpdate}
            quotaRemindEnabled={quotaRemindEnabled}
            quotaRemindThreshold={quotaRemindThreshold}
          />
        )}
      </CardContent>
    </Card>
  )
}
