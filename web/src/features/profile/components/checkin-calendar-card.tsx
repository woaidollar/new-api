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
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { Dialog } from '@/components/dialog'
import { Turnstile } from '@/components/turnstile'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from '@/components/ui/tooltip'
import { useStatus } from '@/hooks/use-status'
import { formatQuotaWithCurrency } from '@/lib/currency'
import dayjs from '@/lib/dayjs'
import { handleServerError } from '@/lib/handle-server-error'
import { createServerError } from '@/lib/server-error-message'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

import { getCheckinStatus, getUserProfile, performCheckin } from '../api'
import type { CheckinRecord } from '../types'

function useCheckinMonth(userId: number, month: string) {
  const { t } = useTranslation()
  return useQuery({
    queryKey: ['checkin-status', userId, month],
    queryFn: async () => {
      const res = await getCheckinStatus(month)
      if (res.success && res.data) return res.data
      throw createServerError(res, t('Failed to fetch checkin status'))
    },
    staleTime: 30000,
  })
}

export function CheckinCalendarCard({ userId }: { userId: number }) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const queryClient = useQueryClient()
  const turnstileSiteKey = status?.turnstile_site_key || ''
  const turnstileEnabled = !!(status?.turnstile_check && turnstileSiteKey)
  const [checkinLoading, setCheckinLoading] = useState(false)
  const [turnstileModalVisible, setTurnstileModalVisible] = useState(false)
  const [turnstileWidgetKey, setTurnstileWidgetKey] = useState(0)
  const today = dayjs().format('YYYY-MM-DD')
  const { data, isLoading, refetch } = useCheckinMonth(
    userId,
    today.slice(0, 7)
  )
  const stats = data?.stats
  const checkedToday = stats?.checked_in_today === true
  const todayAward = stats?.records?.find(
    (record) => record.checkin_date === today
  )?.quota_awarded

  const shouldTriggerTurnstile = useCallback(
    (message?: string) => {
      if (!turnstileEnabled) return false
      if (typeof message !== 'string') return true
      return message.includes('Turnstile')
    },
    [turnstileEnabled]
  )

  const doCheckin = useCallback(
    async (token?: string) => {
      setCheckinLoading(true)
      try {
        const res = await performCheckin(token)
        if (res.success && res.data) {
          toast.success(
            `${t('Check-in successful! Received')} ${formatQuotaWithCurrency(res.data.quota_awarded)}`
          )
          setTurnstileModalVisible(false)
          const [, profile] = await Promise.allSettled([
            queryClient.invalidateQueries({
              queryKey: ['checkin-status', userId],
            }),
            getUserProfile(),
          ])
          const auth = useAuthStore.getState().auth
          if (
            profile.status === 'fulfilled' &&
            profile.value.success &&
            profile.value.data?.id === userId &&
            auth.user?.id === userId
          ) {
            auth.setUser({ ...auth.user, quota: profile.value.data.quota })
          }
        } else {
          if (!token && shouldTriggerTurnstile(res.message)) {
            if (!turnstileSiteKey) {
              toast.error(t('Turnstile is enabled but site key is empty.'))
              return
            }
            setTurnstileModalVisible(true)
            return
          }
          if (token && shouldTriggerTurnstile(res.message)) {
            setTurnstileWidgetKey((v) => v + 1)
          }
          handleServerError(res, t('Check-in failed'))
        }
      } catch (error) {
        handleServerError(error, t('Check-in failed'))
      } finally {
        setCheckinLoading(false)
      }
    },
    [queryClient, shouldTriggerTurnstile, t, turnstileSiteKey, userId]
  )

  if (isLoading) return <Skeleton className='min-h-28 rounded-xl' />

  let checkinButtonLabel = t('Check in now')
  if (checkinLoading) {
    checkinButtonLabel = t('Loading...')
  } else if (checkedToday) {
    checkinButtonLabel = t('Checked in')
  }

  return (
    <TooltipProvider delay={100}>
      <Dialog
        open={turnstileModalVisible}
        onOpenChange={(open) => {
          setTurnstileModalVisible(open)
          if (!open) {
            setTurnstileWidgetKey((v) => v + 1)
          }
        }}
        title={t('Security Check')}
        contentClassName='sm:max-w-md'
        contentHeight='auto'
        bodyClassName='space-y-4'
      >
        <div className='text-muted-foreground text-sm'>
          {t('Please complete the security check to continue.')}
        </div>
        <div className='flex justify-center py-4'>
          <Turnstile
            key={turnstileWidgetKey}
            siteKey={turnstileSiteKey}
            onVerify={(token) => {
              doCheckin(token)
            }}
            onExpire={() => {
              setTurnstileWidgetKey((v) => v + 1)
            }}
          />
        </div>
      </Dialog>

      <section className='bg-card flex min-w-0 flex-col justify-between gap-2 rounded-xl border px-4 py-3 sm:px-5 dark:bg-transparent'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <h3 className='flex items-center gap-2 text-sm font-semibold'>
            <CalendarDays aria-hidden className='size-[18px]' />
            {t('Daily Check-in')}
          </h3>
          {stats ? (
            <Button
              onClick={() => doCheckin()}
              disabled={checkinLoading || checkedToday}
              size='sm'
              variant={checkedToday ? 'secondary' : 'default'}
              className='font-normal'
            >
              {checkinButtonLabel}
            </Button>
          ) : (
            <Button size='sm' variant='outline' onClick={() => void refetch()}>
              {t('Retry')}
            </Button>
          )}
        </div>
        {!stats ? (
          <p className='text-muted-foreground text-xs'>
            {t('Failed to fetch checkin status')}
          </p>
        ) : (
          <>
            <p className='text-muted-foreground text-xs'>
              {checkedToday && todayAward !== undefined
                ? `${t('Today')} +${formatQuotaWithCurrency(todayAward)}`
                : t('Check in daily to receive random quota rewards')}
            </p>
            <div className='flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-xs'>
              <span className='text-muted-foreground'>
                {t('Total earned')}{' '}
                <span className='text-foreground tabular-nums'>
                  {formatQuotaWithCurrency(stats.total_quota)}
                </span>
              </span>
              <Dialog
                title={t('Daily Check-in')}
                contentClassName='sm:max-w-md'
                titleClassName='text-muted-foreground font-normal'
                bodyClassName='text-muted-foreground font-normal'
                trigger={
                  <button
                    type='button'
                    className='text-muted-foreground hover:text-foreground flex items-center gap-1'
                  >
                    {t('View details')}
                    <ChevronRight
                      aria-hidden
                      className='size-3.5 rtl:rotate-180'
                    />
                  </button>
                }
              >
                <CheckinCalendar userId={userId} />
              </Dialog>
            </div>
          </>
        )}
      </section>
    </TooltipProvider>
  )
}

function CheckinCalendar({ userId }: { userId: number }) {
  const { t } = useTranslation()
  const [currentMonth, setCurrentMonth] = useState(() => new Date())
  const {
    data: checkinData,
    isLoading,
    refetch,
  } = useCheckinMonth(userId, dayjs(currentMonth).format('YYYY-MM'))
  const todayString = dayjs().format('YYYY-MM-DD')
  const checkinRecordsMap = useMemo(() => {
    const map: Record<string, number> = {}
    const records = checkinData?.stats?.records || []
    records.forEach((record: CheckinRecord) => {
      map[record.checkin_date] = record.quota_awarded
    })
    return map
  }, [checkinData?.stats?.records])

  const monthlyQuota = useMemo(() => {
    const records = checkinData?.stats?.records || []
    return records.reduce(
      (sum: number, record: CheckinRecord) => sum + (record.quota_awarded || 0),
      0
    )
  }, [checkinData?.stats?.records])

  const handlePrevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    )
  }

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    )
  }

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startDayOfWeek = firstDay.getDay() // 0 = Sunday

    const days: Array<{ date: Date; isCurrentMonth: boolean }> = []

    // Fill leading empty days
    for (let i = 0; i < startDayOfWeek; i++) {
      const d = new Date(year, month, -startDayOfWeek + i + 1)
      days.push({ date: d, isCurrentMonth: false })
    }

    // Fill current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true })
    }

    // Fill trailing empty days to complete the grid
    const remaining = 7 - (days.length % 7)
    if (remaining < 7) {
      for (let i = 1; i <= remaining; i++) {
        days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false })
      }
    }

    return days
  }, [currentMonth])

  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  if (isLoading) return <Skeleton className='h-72' />
  if (!checkinData) {
    return (
      <div className='flex items-center justify-between gap-2 text-sm'>
        {t('Failed to fetch checkin status')}
        <Button size='sm' variant='outline' className='font-normal' onClick={() => void refetch()}>
          {t('Retry')}
        </Button>
      </div>
    )
  }
  return (
    <>
      {/* Stats */}
      <div className='grid grid-cols-3 gap-px border-b'>
        <div className='min-w-0 px-1 pb-3 text-center'>
          <div className='text-base font-normal wrap-anywhere tabular-nums'>
            {checkinData?.stats?.total_checkins || 0}
          </div>
          <div className='text-muted-foreground mt-0.5 text-[10px] font-normal sm:mt-1 sm:text-xs'>
            {t('Total check-ins')}
          </div>
        </div>
        <div className='min-w-0 px-1 pb-3 text-center'>
          <div className='text-base font-normal wrap-anywhere tabular-nums'>
            {formatQuotaWithCurrency(monthlyQuota)}
          </div>
          <div className='text-muted-foreground mt-0.5 text-[10px] font-normal sm:mt-1 sm:text-xs'>
            {t('This month')}
          </div>
        </div>
        <div className='min-w-0 px-1 pb-3 text-center'>
          <div className='text-base font-normal wrap-anywhere tabular-nums'>
            {formatQuotaWithCurrency(checkinData.stats.total_quota)}
          </div>
          <div className='text-muted-foreground mt-0.5 text-[10px] font-normal sm:mt-1 sm:text-xs'>
            {t('Total earned')}
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className='pt-3'>
        <div className='space-y-3'>
          {/* Month navigation */}
          <div className='flex items-center justify-between'>
            <h4 className='text-xs font-normal sm:text-sm'>
              {dayjs(currentMonth).format('YYYY-MM')}
            </h4>
            <div className='flex items-center gap-0.5 sm:gap-1'>
              <Button
                variant='ghost'
                size='icon'
                className='h-7 w-7 sm:h-8 sm:w-8'
                aria-label={t('Previous')}
                onClick={handlePrevMonth}
              >
                <ChevronLeft className='h-3.5 w-3.5 sm:h-4 sm:w-4' />
              </Button>
              <Button
                variant='ghost'
                size='icon'
                className='h-7 w-7 sm:h-8 sm:w-8'
                aria-label={t('Next')}
                onClick={handleNextMonth}
              >
                <ChevronRight className='h-3.5 w-3.5 sm:h-4 sm:w-4' />
              </Button>
            </div>
          </div>

          {/* Calendar grid */}
          <div className='grid grid-cols-7 gap-0.5 sm:gap-1'>
            {/* Week day headers */}
            {weekDays.map((day) => (
              <div
                key={day}
                className='text-muted-foreground flex h-7 items-center justify-center text-[10px] font-normal sm:h-8 sm:text-xs'
              >
                {day}
              </div>
            ))}

            {/* Calendar days */}
            {calendarDays.map((dayObj) => {
              const dateStr = `${dayObj.date.getFullYear()}-${String(
                dayObj.date.getMonth() + 1
              ).padStart(2, '0')}-${String(dayObj.date.getDate()).padStart(
                2,
                '0'
              )}`
              const isToday = dateStr === todayString
              const quotaAwarded = checkinRecordsMap[dateStr]
              const isCheckedIn = quotaAwarded !== undefined
              const dayNum = dayObj.date.getDate()

              const dayButton = (
                <Button
                  key={dateStr}
                  variant={isToday ? 'default' : 'ghost'}
                  disabled={!dayObj.isCurrentMonth}
                  className={cn(
                    'relative flex h-9 w-full flex-col items-center justify-center rounded-lg px-0 text-xs font-normal sm:h-10 sm:text-sm',
                    !isToday && 'hover:text-muted-foreground',
                    !dayObj.isCurrentMonth &&
                      'text-muted-foreground/40 cursor-default'
                  )}
                >
                  <span className='tabular-nums'>{dayNum}</span>
                  {isCheckedIn && !isToday && (
                    <span className='bg-success absolute bottom-0.5 size-1 rounded-full sm:bottom-1' />
                  )}
                </Button>
              )

              if (isCheckedIn && dayObj.isCurrentMonth) {
                return (
                  <Tooltip key={dateStr}>
                    <TooltipTrigger render={dayButton} />
                    <TooltipContent>
                      <div className='text-xs'>
                        <div className='font-normal'>{t('Checked in')}</div>
                        <div className='text-muted-foreground mt-0.5'>
                          +{formatQuotaWithCurrency(quotaAwarded)}
                        </div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return dayButton
            })}
          </div>

          {/* Footer hint */}
          <div className='text-muted-foreground border-t pt-3 text-center text-[11px] sm:pt-4 sm:text-xs'>
            {t('You can only check in once per day')}
          </div>

          <div className='bg-muted/30 text-muted-foreground rounded-lg border p-3 text-xs'>
            <ul className='list-disc space-y-1 pl-5'>
              <li>{t('Check in daily to receive random quota rewards')}</li>
              <li>{t('Rewards will be added directly to your balance')}</li>
              <li>{t('Do not repeat check-in; only once per day')}</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}
