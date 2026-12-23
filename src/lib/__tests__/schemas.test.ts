import { describe, expect, it } from 'vitest'
import { listingFormSchema, toListingWriteBody } from '@/lib/schemas'

const baseSale = {
  purpose: 'SALE' as const,
  propertyType: 'CONDO' as const,
  title: 'Spacious 2BR Condo near Junction City',
  description: 'Bright corner unit with city views, 24h security, and backup generator.',
  priceLakhs: 4500,
  priceNegotiable: true,
  bedrooms: 2,
  bathrooms: 2,
  areaSqft: 1200,
  landWidthFt: null,
  landLengthFt: null,
  floor: 8,
  hasLift: true,
  ownershipDoc: 'GRANT' as const,
  furnishing: null,
  advanceMonths: null,
  cityId: 1,
  townshipId: 21,
  address: 'Pabedan Township, Yangon',
}

describe('listingFormSchema & toListingWriteBody', () => {
  it('accepts a valid SALE condo listing and converts price to MMK', () => {
    const parsed = listingFormSchema.parse(baseSale)
    const body = toListingWriteBody(parsed)
    expect(body.priceMmk).toBe(450_000_000)
    expect(body.ownershipDoc).toBe('GRANT')
    expect(body.furnishing).toBeNull()
    expect(body.advanceMonths).toBeNull()
  })

  it('accepts a valid RENT listing with furnishing and advanceMonths', () => {
    const parsed = listingFormSchema.parse({
      ...baseSale,
      purpose: 'RENT',
      priceLakhs: 12,
      ownershipDoc: null,
      furnishing: 'FULLY_FURNISHED',
      advanceMonths: 6,
    })
    const body = toListingWriteBody(parsed)
    expect(body.priceMmk).toBe(1_200_000)
    expect(body.ownershipDoc).toBeNull()
    expect(body.furnishing).toBe('FULLY_FURNISHED')
    expect(body.advanceMonths).toBe(6)
  })

  it('rejects LAND listings with bedrooms or bathrooms', () => {
    const result = listingFormSchema.safeParse({
      ...baseSale,
      propertyType: 'LAND',
      bedrooms: 2,
      bathrooms: 1,
    })
    expect(result.success).toBe(false)
  })

  it('accepts LAND listings when bedrooms and bathrooms are null', () => {
    const result = listingFormSchema.safeParse({
      ...baseSale,
      propertyType: 'LAND',
      bedrooms: null,
      bathrooms: null,
      landWidthFt: 40,
      landLengthFt: 60,
    })
    expect(result.success).toBe(true)
  })

  it('rejects ownershipDoc on RENT listings', () => {
    const result = listingFormSchema.safeParse({
      ...baseSale,
      purpose: 'RENT',
      ownershipDoc: 'GRANT',
    })
    expect(result.success).toBe(false)
  })

  it('rejects furnishing or advanceMonths on SALE listings', () => {
    const result = listingFormSchema.safeParse({
      ...baseSale,
      purpose: 'SALE',
      furnishing: 'SEMI_FURNISHED',
      advanceMonths: 3,
    })
    expect(result.success).toBe(false)
  })

  it('rejects short titles and non-positive prices', () => {
    const result = listingFormSchema.safeParse({
      ...baseSale,
      title: 'Too short',
      priceLakhs: 0,
    })
    expect(result.success).toBe(false)
  })
})
