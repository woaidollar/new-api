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
import { lazy, Suspense, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Dialog } from '@/components/dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useStatus } from '@/hooks/use-status'
import { resolveAuthentication } from '@/lib/auth-session'
import { useAuthStore } from '@/stores/auth-store'

import { takeAuthPrompt } from '@/features/auth/lib/auth-prompt'

import { TermsFooter } from './terms-footer'

const UserAuthForm = lazy(() =>
  import('../sign-in/components/user-auth-form').then((m) => ({
    default: m.UserAuthForm,
  }))
)
const SignUpForm = lazy(() =>
  import('../sign-up/components/sign-up-form').then((m) => ({
    default: m.SignUpForm,
  }))
)

const ForgotPasswordForm = lazy(() =>
  import('../forgot-password/components/forgot-password-form').then((m) => ({
    default: m.ForgotPasswordForm,
  }))
)

export function AuthDialog(props: { onOpen: () => void; global?: boolean }) {
  const [open, setOpen] = useState(false)
  const [redirectTo, setRedirectTo] = useState<string>()
  const authenticated = useAuthStore((s) => !!s.auth.user)
  useEffect(() => {
    if (!props.global) return
    const show = (event: Event) => {
      const prompt = takeAuthPrompt()
      setRedirectTo(prompt?.redirect ?? (event as CustomEvent<string | undefined>).detail ?? window.location.pathname + window.location.search + window.location.hash)
      void resolveAuthentication()
      setRegister(false)
      setForgot(false)
      setOpen(true)
    }
    window.addEventListener('open-auth-dialog', show)
    const pendingPrompt = takeAuthPrompt()
    if (pendingPrompt) {
      setRedirectTo(pendingPrompt.redirect)
      setOpen(true)
    }
    return () => window.removeEventListener('open-auth-dialog', show)
  }, [props.global])
  useEffect(() => {
    if (authenticated && props.global) setOpen(false)
  }, [authenticated, props.global])
  const { t } = useTranslation()
  const { status } = useStatus()
  const checking = useAuthStore((s) => s.auth.bootstrapState === 'checking')
  const [register, setRegister] = useState(false)
  const [forgot, setForgot] = useState(false)
  const passwordEnabled = status?.password_login_enabled ?? status?.data?.password_login_enabled ?? true
  const canRegister =
    !status?.self_use_mode_enabled &&
    (status?.register_enabled ?? status?.data?.register_enabled ?? true)
  const signingUp = canRegister && register
  const spinner = <Spinner className='mx-auto my-8' />
  const form = forgot ? (
    passwordEnabled && <ForgotPasswordForm />
  ) : signingUp ? (
    <SignUpForm onRegistered={() => setRegister(false)} />
  ) : (
    <UserAuthForm redirectTo={props.global ? redirectTo : undefined} onForgotPassword={() => setForgot(true)} />
  )

  return (
    <Dialog
      disablePointerDismissal
      open={props.global ? open : undefined}
      trigger={props.global ? undefined : (
        <Button size='sm' className='h-8 rounded-lg px-3.5 text-xs font-medium'>
          {t('Sign in')}
          {canRegister && `/${t('Sign up')}`}
        </Button>
      )}
      onOpenChange={(open, details) => {
        if (!open && details.reason === 'escape-key') {
          details.cancel()
          return
        }
        if (props.global) setOpen(open)
        if (open) {
          props.onOpen()
          setRegister(false)
          setForgot(false)
          void resolveAuthentication()
        }
      }}
      title={forgot ? t('Forgot password') : signingUp ? t('Create an account') : t('Sign in')}
      titleClassName='text-center text-2xl font-semibold tracking-tight'
      description={
        forgot ? (
          <>
            {t('Enter your registered email and we will send you a link to reset your password.')}{' '}
            <Button type='button' variant='link' className='h-auto p-0 underline' onClick={() => setForgot(false)}>
              {t('Back to login')}
            </Button>
          </>
        ) : canRegister && (
          <>
            {signingUp
              ? t('Already have an account?')
              : t("Don't have an account?")}{' '}
            <Button
              type='button'
              variant='link'
              className='h-auto p-0 underline'
              onClick={() => setRegister(!signingUp)}
            >
              {signingUp ? t('Sign in') : t('Sign up')}
            </Button>
          </>
        )
      }
      descriptionClassName='text-center'
      contentClassName='auth-card'
      bodyClassName='space-y-5'
    >
      <Suspense fallback={spinner}>
        {checking ? spinner : form}
        {!forgot && (
          <TermsFooter
            variant={signingUp ? 'sign-up' : 'sign-in'}
            status={status}
          />
        )}
      </Suspense>
    </Dialog>
  )
}
