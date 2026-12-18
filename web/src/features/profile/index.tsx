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
import { SectionPageLayout } from '@/components/layout'
import { useStatus } from '@/hooks/use-status'

import { ProfileSettingsCard } from './components/profile-settings-card'
import { useProfile } from './hooks'

export function Profile() {
  const { profile, loading, refreshProfile } = useProfile()
  const { status } = useStatus()

  return (
    <SectionPageLayout contentClassName='px-4 pt-6 pb-6 sm:px-6'>
      <SectionPageLayout.Content>
        <ProfileSettingsCard
          profile={profile}
          loading={loading}
          onProfileUpdate={refreshProfile}
          quotaRemindEnabled={status?.quota_remind_enabled !== false}
          quotaRemindThreshold={status?.quota_remind_threshold ?? 0}
        />
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
