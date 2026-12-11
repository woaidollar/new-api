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
export type DailyUsdCnyRate = {
  date: string
  rate: number
}

type FrankfurterRate = {
  base?: unknown
  quote?: unknown
  date?: unknown
  rate?: unknown
}

export function parseDailyUsdCnyRate(payload: unknown): DailyUsdCnyRate {
  if (!Array.isArray(payload)) {
    throw new Error('Invalid USD/CNY rate response')
  }

  const record = payload.find(
    (entry): entry is FrankfurterRate =>
      typeof entry === 'object' &&
      entry !== null &&
      (entry as FrankfurterRate).base === 'USD' &&
      (entry as FrankfurterRate).quote === 'CNY'
  )
  const rate = record?.rate
  const date = record?.date

  if (
    typeof rate !== 'number' ||
    !Number.isFinite(rate) ||
    rate <= 0 ||
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    throw new Error('Invalid USD/CNY rate response')
  }

  return { date, rate }
}

export async function fetchDailyUsdCnyRate(): Promise<DailyUsdCnyRate> {
  const response = await fetch(
    'https://api.frankfurter.dev/v2/rates?base=USD&quotes=CNY',
    { headers: { Accept: 'application/json' } }
  )

  if (!response.ok) {
    throw new Error(`USD/CNY rate request failed: ${response.status}`)
  }

  return parseDailyUsdCnyRate(await response.json())
}
