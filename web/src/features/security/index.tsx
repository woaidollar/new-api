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
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { SectionPageLayout } from '@/components/layout/components/section-page-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { TitledCard } from '@/components/ui/titled-card'
import { useProfile } from '@/features/profile/hooks/use-profile'

import { AccessTokensCard } from './components/access-tokens-card'
import { AccountActionCard } from './components/account-action-card'
import { AccountBindings } from './components/account-bindings'
import { LoginSessionsCard } from './components/login-sessions-card'
import { PasskeyCard } from './components/passkey-card'
import { PrivacyCard } from './components/privacy-card'
import { TwoFACard } from './components/two-fa-card'

export function Security() {
  const { t } = useTranslation()
  const { profile, loading, refreshProfile, fetchProfile } = useProfile()

  let content: ReactNode
  if (loading) {
    content = (
      <div role='status' aria-label={t('Loading...')} className='space-y-3'>
        <Skeleton className='h-28 w-full' />
        <Skeleton className='h-52 w-full' />
        <Skeleton className='h-52 w-full' />
      </div>
    )
  } else if (!profile) {
    content = (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>{t('Failed to load profile')}</EmptyTitle>
          <EmptyDescription>
            {t('Refresh the list and try again.')}
          </EmptyDescription>
        </EmptyHeader>
        <Button
          type='button'
          variant='outline'
          onClick={() => void fetchProfile()}
        >
          {t('Retry')}
        </Button>
      </Empty>
    )
  } else {
    content = (
      <div className='grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.46fr)] xl:items-start'>
        <div className='min-w-0 space-y-5'>
          <section
            aria-labelledby='security-authentication'
            className='space-y-3'
          >
            <h2
              id='security-authentication'
              className='text-foreground text-sm font-medium'
            >
              {t('Login & Authentication')}
            </h2>
            <AccountActionCard
              action='password'
              username={profile.username}
              hasPassword={profile.has_password}
              onUpdate={refreshProfile}
            />
            <TitledCard
              title={t('Account Bindings')}
              headerClassName='px-3 py-2.5 !pb-2.5 sm:px-4 sm:py-2.5 sm:!pb-2.5'
              contentClassName='p-3 sm:p-3'
              titleClassName='text-sm font-medium sm:text-sm'
              disableHoverEffect
            >
              <AccountBindings profile={profile} onUpdate={refreshProfile} />
            </TitledCard>
          </section>
          <section aria-labelledby='security-access' className='space-y-3'>
            <h2
              id='security-access'
              className='text-foreground text-sm font-medium'
            >
              {t('Sessions & Access')}
            </h2>
            <LoginSessionsCard />
            <AccessTokensCard />
          </section>
          <section aria-labelledby='security-account' className='space-y-3'>
            <h2
              id='security-account'
              className='text-foreground text-sm font-medium'
            >
              {t('Account Actions')}
            </h2>
            <AccountActionCard action='delete' username={profile.username} />
          </section>
        </div>
        <aside
          aria-labelledby='security-verification'
          className='min-w-0 space-y-5 xl:sticky xl:top-0'
        >
          <div className='space-y-3'>
            <h2
              id='security-verification'
              className='text-foreground text-sm font-medium'
            >
              {t('Security verification')}
            </h2>
            <PasskeyCard loading={loading} />
            <TwoFACard loading={loading} />
          </div>
          <section aria-labelledby='security-privacy' className='space-y-3'>
            <h2
              id='security-privacy'
              className='text-foreground text-sm font-medium'
            >
              {t('Privacy')}
            </h2>
            <PrivacyCard profile={profile} onUpdate={refreshProfile} />
          </section>
        </aside>
      </div>
    )
  }

  return (
    <SectionPageLayout contentClassName='px-4 pt-6 pb-6 sm:px-6'>
      <SectionPageLayout.Content>
        <Card
          data-card-hover='false'
          className='account-settings-panel gap-0 overflow-clip py-0 dark:bg-transparent'
          style={{
            fontFamily:
              '"Public Sans Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          }}
        >
          <CardHeader className='bg-card gap-1 border-b p-4'>
            <h1 className='text-foreground text-base font-semibold'>
              {t('Security & Access')}
            </h1>
            <p className='text-muted-foreground text-xs'>
              {t('Manage your security settings and account access')}
            </p>
          </CardHeader>
          <CardContent className='p-4 sm:p-6'>{content}</CardContent>
        </Card>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
