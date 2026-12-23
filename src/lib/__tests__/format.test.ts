import { describe, expect, it } from 'vitest'
import {
  formatLakhs,
  lakhsToMmk,
  maskPhone,
  messengerLink,
  mmkToLakhs,
  telLink,
  toInternationalPhone,
  viberLink,
} from '@/lib/format'

describe('formatLakhs & currency helpers', () => {
  it('formats whole Lakhs for SALE', () => {
    expect(formatLakhs(450_000_000, 'SALE')).toBe('4,500 Lakhs')
  })

  it('formats whole Lakhs for RENT with / month', () => {
    expect(formatLakhs(1_200_000, 'RENT')).toBe('12 Lakhs / month')
  })

  it('trims trailing zeros and keeps up to 2 decimal places', () => {
    expect(formatLakhs(350_000, 'SALE')).toBe('3.5 Lakhs')
    expect(formatLakhs(1_255_000, 'RENT')).toBe('12.55 Lakhs / month')
    expect(formatLakhs(1_000_000, 'SALE')).toBe('10 Lakhs')
  })

  it('handles zero and non-finite inputs safely', () => {
    expect(formatLakhs(0, 'SALE')).toBe('0 Lakhs')
    expect(formatLakhs(Number.NaN, 'RENT')).toBe('0 Lakhs / month')
  })

  it('converts between MMK and Lakhs', () => {
    expect(mmkToLakhs(350_000)).toBe(3.5)
    expect(lakhsToMmk(3.5)).toBe(350_000)
    expect(lakhsToMmk(4500)).toBe(450_000_000)
  })
})

describe('Myanmar phone & contact link helpers', () => {
  it('converts 09 numbers to +959', () => {
    expect(toInternationalPhone('09123456789')).toBe('+959123456789')
    expect(toInternationalPhone('+959123456789')).toBe('+959123456789')
    expect(toInternationalPhone(null)).toBeNull()
  })

  it('builds tel, viber, and messenger links', () => {
    expect(telLink('09123456789')).toBe('tel:+959123456789')
    expect(viberLink('09123456789')).toBe('viber://chat?number=%2B959123456789')
    expect(messengerLink('@koaung')).toBe('https://m.me/koaung')
    expect(messengerLink('')).toBeNull()
  })

  it('masks phone numbers except prefix and last 2 digits', () => {
    expect(maskPhone('09123456789')).toBe('0912 ••••• 89')
  })
})
