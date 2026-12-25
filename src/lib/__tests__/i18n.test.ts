import { describe, expect, it } from 'vitest'
import { formatLakhs, formatMmk } from '@/lib/format'
import { TRANSLATIONS, translate } from '@/lib/i18n'

describe('i18n & localized formatting', () => {
  it('has matching keys across my, en, and ja', () => {
    const myKeys = Object.keys(TRANSLATIONS.my).sort()
    expect(Object.keys(TRANSLATIONS.en).sort()).toEqual(myKeys)
    expect(Object.keys(TRANSLATIONS.ja).sort()).toEqual(myKeys)
  })

  it('interpolates variables in translations', () => {
    expect(translate('en', 'search.resultsCount', { count: 14 })).toBe('14 listings found')
    expect(translate('ja', 'search.resultsCount', { count: 14 })).toBe(
      '14 件の物件が見つかりました',
    )
    expect(translate('my', 'search.resultsCount', { count: 14 })).toBe(
      'ကြော်ငြာ 14 ခု တွေ့ရှိပါသည်',
    )
  })

  it('formats Lakhs and MMK in all 3 languages', () => {
    expect(formatLakhs(450_000_000, 'SALE', 'en')).toBe('4,500 Lakhs')
    expect(formatLakhs(1_200_000, 'RENT', 'en')).toBe('12 Lakhs / month')
    expect(formatLakhs(450_000_000, 'SALE', 'ja')).toBe('4,500 ラック')
    expect(formatLakhs(1_200_000, 'RENT', 'ja')).toBe('12 ラック / 月')
    expect(formatMmk(1_200_000, 'en')).toBe('1,200,000 MMK')
    expect(formatMmk(1_200_000, 'ja')).toBe('1,200,000 MMK')
  })
})
