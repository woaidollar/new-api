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

import { isTokenBasedModel } from '../lib/model-helpers'
import { withBasePricing } from '../lib/plugin-pricing'
import type { PricingModel } from '../types'

export function ModelPricingRatios({
  model: listedModel,
}: {
  model: PricingModel
}) {
  const { t } = useTranslation()
  const model = withBasePricing(listedModel)
  if (model.billing_expr || model.billing_usage_schema) {
    return (
      <span className='text-muted-foreground text-xs'>
        {t('Dynamic Pricing')}
      </span>
    )
  }
  if (!isTokenBasedModel(model)) {
    return (
      <span className='text-muted-foreground text-xs'>{t('Per Request')}</span>
    )
  }
  const entries = [
    { label: 'Model ratio', value: model.model_ratio },
    { label: 'Completion ratio', value: model.completion_ratio },
    ...(model.cache_ratio != null
      ? [{ label: 'Cache ratio', value: model.cache_ratio }]
      : []),
  ]
  return (
    <dl
      className='col-span-full grid grid-cols-3 gap-2'
      aria-label={t('Pricing Ratios')}
    >
      {entries.map((entry) => (
        <div key={entry.label} className='min-w-0'>
          <dt className='text-muted-foreground text-xs'>{t(entry.label)}</dt>
          <dd className='mt-1 font-mono text-sm font-semibold'>
            {Number.isFinite(entry.value) ? `${entry.value}×` : '—'}
          </dd>
        </div>
      ))}
    </dl>
  )
}
