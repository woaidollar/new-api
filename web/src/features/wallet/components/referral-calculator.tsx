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
import { Calculator } from 'lucide-react'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'

import calculatorBackground from '@/assets/affiliate-calculator.webp'
import { Slider } from '@/components/ui/slider'
import { toIntlLocale } from '@/i18n/languages'
import { formatLocalCurrencyAmount } from '@/lib/currency'

export function ReferralCalculator(props: { rate?: number }) {
  const { t, i18n } = useTranslation()
  const labelId = useId()
  const [amount, setAmount] = useState(500)
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const money = (value: number) =>
    formatLocalCurrencyAmount(value, {
      locale,
      abbreviate: false,
      digitsLarge: 4,
    })
  const rate = props.rate

  return (
    <section className='relative isolate flex min-w-0 flex-col justify-center overflow-hidden rounded-2xl bg-orange-50 p-5 text-stone-950 @lg:p-7 dark:bg-transparent dark:text-stone-100'>
      <img
        src={calculatorBackground}
        alt=''
        className='pointer-events-none absolute inset-0 -z-10 size-full object-fill dark:hidden'
      />
      <h2 className='flex items-center gap-2 text-lg font-semibold @lg:text-xl'>
        <Calculator
          aria-hidden='true'
          className='size-6 shrink-0 text-orange-600 dark:text-orange-400'
        />
        {t('Cashback calculator')}
      </h2>
      <div className='mt-5 flex flex-wrap items-baseline justify-between gap-x-3 text-sm @lg:text-base'>
        <span id={labelId}>{t('Friends’ total credited top-ups')}</span>
        <span className='text-lg font-semibold tabular-nums'>
          {money(amount)}
        </span>
      </div>
      <Slider
        aria-labelledby={labelId}
        min={0}
        max={1000}
        step={10}
        value={[amount]}
        onValueChange={(next) =>
          setAmount(Array.isArray(next) ? next[0] : next)
        }
        className='py-3 [&_[data-slot=slider-range]]:bg-orange-600 [&_[data-slot=slider-thumb]]:size-5 [&_[data-slot=slider-thumb]]:border-[3px] [&_[data-slot=slider-thumb]]:border-orange-600 [&_[data-slot=slider-thumb]]:ring-orange-400/40 [&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-track]]:bg-orange-200'
      />
      <div className='flex justify-between text-xs text-stone-600 dark:text-stone-300'>
        <span>{money(0)}</span>
        <span>{money(1000)}</span>
      </div>
      <div className='mt-5 border-t border-dashed border-orange-300 pt-4 pr-[38%] dark:border-orange-400/50'>
        <p className='text-sm @lg:text-base'>{t('Estimated cashback')}</p>
        <output
          aria-label={t('Estimated cashback')}
          className='my-1 block text-3xl leading-tight font-bold [overflow-wrap:anywhere] text-orange-600 tabular-nums @4xl:text-[clamp(2rem,4cqw,3.25rem)] dark:text-orange-300'
        >
          {rate == null ? '—' : money((amount * rate) / 100)}
        </output>
        <p className='text-sm text-stone-600 dark:text-stone-300'>
          {rate == null ? (
            t('Unavailable')
          ) : (
            <>
              {money(amount)} ×{' '}
              <span aria-label={t('Cashback rate')}>{rate}%</span>
            </>
          )}
        </p>
      </div>
    </section>
  )
}
