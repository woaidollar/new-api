import { getCurrencyLabel } from '@/lib/currency'

export function getMarketplaceCurrencyLabel() {
  const currency = getCurrencyLabel()
  if (currency === 'CNY') return 'CNH'
  return currency === 'Tokens' ? 'USD' : currency
}
