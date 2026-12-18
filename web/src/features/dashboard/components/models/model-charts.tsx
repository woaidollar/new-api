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
import { VChart } from '@visactor/react-vchart'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { useThemeCustomization } from '@/context/theme-customization-provider'
import { useTheme } from '@/context/theme-provider'
import { formatQuota } from '@/lib/format'
import { useThemeRadiusPx } from '@/lib/theme-radius'
import type { TimeGranularity } from '@/lib/time'
import { VCHART_OPTION } from '@/lib/vchart'

import { USAGE_COLORS } from '../../constants'
import { processChartData } from '../../lib/charts'
import type {
  ConsumptionDistributionChartType,
  FlowMetric,
  ModelAnalyticsChartTab,
  QuotaDataItem,
} from '../../types'

interface ModelChartsProps {
  data: QuotaDataItem[]
  ranking: [string, number][]
  timeGranularity: TimeGranularity
  metric: FlowMetric
  analytics: ModelAnalyticsChartTab
  distribution: ConsumptionDistributionChartType
  barEntrance?: 'pending' | number
}

const chartKeys = {
  trend: 'spec_model_line',
  proportion: 'spec_pie',
  top: 'spec_rank_bar',
  bar: 'spec_line',
  area: 'spec_area',
} as const

export function ModelCharts({
  data,
  ranking,
  timeGranularity,
  metric,
  analytics,
  distribution,
  barEntrance,
}: ModelChartsProps) {
  const { t } = useTranslation()
  const { resolvedTheme } = useTheme()
  const { customization } = useThemeCustomization()
  const chartRadius = useThemeRadiusPx(
    '--radius-md',
    `${customization.preset}:${customization.radius}`
  )
  const view = {
    quota: distribution,
    tokens: 'trend',
    requests: analytics,
  } as const
  const selectedView = view[metric]
  const entrance = selectedView === 'bar' ? barEntrance : undefined
  const tokens = metric === 'tokens'
  const charts = useMemo(() => {
    // Token trends use the same integer buckets and tooltips as request trends.
    const rows = tokens
      ? data.map((row) => ({ ...row, count: row.token_used }))
      : data
    return processChartData(rows, timeGranularity, t, chartRadius)
  }, [data, tokens, timeGranularity, t, chartRadius])
  const spec = useMemo(() => {
    const base = charts[chartKeys[selectedView]]
    const isArea = selectedView === 'area' || selectedView === 'trend'
    return {
      ...base,
      theme: resolvedTheme === 'dark' ? 'dark' : 'light',
      background: 'transparent',
      title: { visible: false },
      color: {
        type: 'ordinal',
        domain: [...new Set([...ranking.map(([name]) => name), t('Other')])],
        range: USAGE_COLORS,
      },
      ...(metric === 'quota'
        ? {
            // Plot unrounded units so small charges remain visible in every currency.
            yField: 'rawQuota',
            axes: [
              {
                orient: 'left',
                label: {
                  formatMethod: (value: string | number) =>
                    formatQuota(Number(value)),
                },
                grid: { style: { lineDash: [3, 3] } },
              },
              { orient: 'bottom' },
            ],
          }
        : {}),
      // Keep the final axes in place while waiting. Only the bars grow when
      // the preview starts, without updating the chart on each counter tick.
      ...(entrance === 'pending'
        ? {
            animation: false,
            bar: { style: { opacity: 0 } },
            tooltip: { visible: false },
          }
        : {}),
      ...(typeof entrance === 'number'
        ? {
            animation: entrance > 0,
            animationAppear: {
              duration: entrance,
              easing: 'cubicOut' as const,
            },
          }
        : {}),
      ...(isArea
        ? {
            stack: true,
            legends: {
              visible: true,
              orient: 'top',
              position: 'start',
              maxRow: 1,
              item: { shape: { style: { symbolType: 'circle' } } },
            },
            area: { style: { fillOpacity: 0.23, curveType: 'monotone' } },
            line: { style: { lineWidth: 1.6, curveType: 'monotone' } },
          }
        : {}),
    }
  }, [charts, selectedView, metric, resolvedTheme, ranking, t, entrance])
  return (
    <VChart
      key={[
        resolvedTheme,
        metric,
        selectedView,
        timeGranularity,
        entrance === 'pending',
      ].join('-')}
      spec={spec}
      option={VCHART_OPTION}
    />
  )
}
