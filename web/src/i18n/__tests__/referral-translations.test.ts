import { describe, expect, test } from 'vitest'

const resources = import.meta.glob<{ translation: Record<string, string> }>(
  '../locales/*.json',
  { eager: true, import: 'default' }
)

const keys = [
  'Earn <rate>{{percent}}%</rate> cashback when friends sign up and top up.',
  'Cashback calculator',
  'Friends’ total credited top-ups',
  'Estimated cashback',
  'Share your link or invitation code with friends.',
  'Cashback rate',
  'Referral recharge percentage',
  'Referral rewards are calculated from credited top-up quota. Set to 0 to disable.',
  'Referral commission history',
  'Referred user ID',
  'Top-up quota',
  'Commission rate',
  'Commission',
  'No commission records yet',
  'Invalid transfer amount',
  'Invitation quota is insufficient or wallet limit exceeded!',
  'Referral recharge percentage must be between 0 and 100',
]

describe('referral translations', () => {
  test.each(Object.entries(resources))(
    '%s exposes referral messages in the translation namespace',
    (_, resource) => {
      for (const key of keys) {
        expect(resource.translation[key], key).toBeTruthy()
      }
    }
  )

  test('Simplified Chinese displays translated commission headings', () => {
    expect(
      resources['../locales/zh.json'].translation['Referral commission history']
    ).toBe('推广返佣记录')
    expect(resources['../locales/zh.json'].translation['Commission rate']).toBe(
      '返佣比例'
    )
  })
})
