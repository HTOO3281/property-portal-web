import { z } from 'zod'
import {
  FURNISHINGS,
  NO_ROOMS_TYPES,
  OWNERSHIP_DOCS,
  PROPERTY_TYPES,
  REPORT_REASONS,
} from '@/lib/constants'
import { MM_PHONE_REGEX, lakhsToMmk } from '@/lib/format'
import type {
  Furnishing,
  ListingWriteBody,
  OwnershipDoc,
  PropertyType,
  Purpose,
  ReportReason,
} from '@/types/api'

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be at most ${max} characters`)
    .optional()
    .or(z.literal(''))

const optionalPhone = z
  .string()
  .trim()
  .refine((v) => v === '' || MM_PHONE_REGEX.test(v), {
    message: 'Enter a valid Myanmar phone number (e.g. 0912345678)',
  })
  .optional()
  .or(z.literal(''))

/** Parse an optional numeric form input (string or number) into number | null. */
function optionalPositiveInt(max?: number) {
  return z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((val): number | null => {
      if (val === '' || val === null || val === undefined) return null
      const n = typeof val === 'number' ? val : Number(val)
      return Number.isNaN(n) ? Number.NaN : n
    })
    .refine((n) => n === null || (Number.isInteger(n) && n >= 1), {
      message: 'Must be a positive whole number',
    })
    .refine((n) => n === null || max === undefined || n <= max, {
      message: `Must be at most ${max}`,
    })
}

function optionalNonNegativeInt(max: number) {
  return z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((val): number | null => {
      if (val === '' || val === null || val === undefined) return null
      const n = typeof val === 'number' ? val : Number(val)
      return Number.isNaN(n) ? Number.NaN : n
    })
    .refine((n) => n === null || (Number.isInteger(n) && n >= 0 && n <= max), {
      message: `Must be a whole number between 0 and ${max}`,
    })
}

/* ---------- Auth ---------- */

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})
export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be at most 80 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(MM_PHONE_REGEX, 'Enter a valid Myanmar phone number (e.g. 0912345678)'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})
export type RegisterFormValues = z.infer<typeof registerSchema>

/* ---------- Profile & Agent Verification ---------- */

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be at most 80 characters'),
  phone: z
    .string()
    .trim()
    .regex(MM_PHONE_REGEX, 'Enter a valid Myanmar phone number (e.g. 0912345678)'),
  viberPhone: optionalPhone,
  messengerUsername: optionalTrimmed(80),
  agencyName: optionalTrimmed(100),
})
export type ProfileFormValues = z.infer<typeof profileSchema>

export const agentVerificationSchema = z.object({
  agencyName: z
    .string()
    .trim()
    .min(2, 'Agency name must be at least 2 characters')
    .max(100, 'Agency name must be at most 100 characters'),
})
export type AgentVerificationFormValues = z.infer<typeof agentVerificationSchema>

/* ---------- Report ---------- */

export const reportSchema = z.object({
  reason: z.enum(REPORT_REASONS as [ReportReason, ...ReportReason[]], {
    message: 'Select a reason',
  }),
  note: optionalTrimmed(500),
})
export type ReportFormValues = z.infer<typeof reportSchema>

/* ---------- Listing Multi-Step Form ---------- */

export const listingBasicsSchema = z.object({
  purpose: z.enum(['SALE', 'RENT'] as [Purpose, ...Purpose[]]),
  propertyType: z.enum(PROPERTY_TYPES as [PropertyType, ...PropertyType[]]),
  title: z
    .string()
    .trim()
    .min(10, 'Title must be at least 10 characters')
    .max(120, 'Title must be at most 120 characters'),
  description: z
    .string()
    .trim()
    .min(30, 'Description must be at least 30 characters')
    .max(5000, 'Description must be at most 5000 characters'),
  priceLakhs: z
    .union([z.number(), z.string()])
    .transform((v) => (typeof v === 'number' ? v : Number(v)))
    .refine((n) => Number.isFinite(n) && n > 0, {
      message: 'Price in Lakhs must be greater than 0',
    }),
  priceNegotiable: z.boolean().default(false),
})

export const listingDetailsSchema = z.object({
  bedrooms: optionalNonNegativeInt(20),
  bathrooms: optionalNonNegativeInt(20),
  areaSqft: optionalPositiveInt(1_000_000),
  landWidthFt: optionalPositiveInt(10_000),
  landLengthFt: optionalPositiveInt(10_000),
  floor: optionalNonNegativeInt(200),
  hasLift: z.boolean().nullable().optional(),
  ownershipDoc: z
    .enum(OWNERSHIP_DOCS as [OwnershipDoc, ...OwnershipDoc[]])
    .nullable()
    .optional(),
  furnishing: z
    .enum(FURNISHINGS as [Furnishing, ...Furnishing[]])
    .nullable()
    .optional(),
  advanceMonths: optionalPositiveInt(24),
})

export const listingLocationSchema = z.object({
  cityId: z
    .union([z.number(), z.string()])
    .transform((v) => Number(v))
    .refine((n) => Number.isInteger(n) && n > 0, { message: 'Select a city' }),
  townshipId: z
    .union([z.number(), z.string()])
    .transform((v) => Number(v))
    .refine((n) => Number.isInteger(n) && n > 0, { message: 'Select a township' }),
  address: z
    .string()
    .trim()
    .min(3, 'Address / ward is required')
    .max(200, 'Address must be at most 200 characters'),
})

export const listingFormSchema = listingBasicsSchema
  .merge(listingDetailsSchema)
  .merge(listingLocationSchema)
  .superRefine((data, ctx) => {
    // SPEC Rule 8: bedrooms/bathrooms must be null for LAND.
    if (NO_ROOMS_TYPES.includes(data.propertyType)) {
      if (data.bedrooms !== null && data.bedrooms !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['bedrooms'],
          message: 'Land listings cannot have bedrooms',
        })
      }
      if (data.bathrooms !== null && data.bathrooms !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['bathrooms'],
          message: 'Land listings cannot have bathrooms',
        })
      }
    }

    // SPEC Rule 8: ownershipDoc only allowed for SALE.
    if (data.purpose === 'RENT' && data.ownershipDoc) {
      ctx.addIssue({
        code: 'custom',
        path: ['ownershipDoc'],
        message: 'Ownership document is only applicable for Sale listings',
      })
    }

    // SPEC Rule 8: advanceMonths / furnishing only allowed for RENT.
    if (data.purpose === 'SALE') {
      if (data.furnishing) {
        ctx.addIssue({
          code: 'custom',
          path: ['furnishing'],
          message: 'Furnishing is only applicable for Rent listings',
        })
      }
      if (data.advanceMonths !== null && data.advanceMonths !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['advanceMonths'],
          message: 'Advance months is only applicable for Rent listings',
        })
      }
    }
  })

export type ListingFormValues = z.input<typeof listingFormSchema>
export type ListingFormParsed = z.output<typeof listingFormSchema>

/** Convert validated form data into the API `ListingWriteBody` payload, enforcing SPEC conditional nulls. */
export function toListingWriteBody(data: ListingFormParsed): ListingWriteBody {
  const isLand = NO_ROOMS_TYPES.includes(data.propertyType)
  const isSale = data.purpose === 'SALE'
  const isRent = data.purpose === 'RENT'

  return {
    townshipId: data.townshipId,
    purpose: data.purpose,
    propertyType: data.propertyType,
    title: data.title.trim(),
    description: data.description.trim(),
    priceMmk: lakhsToMmk(data.priceLakhs),
    priceNegotiable: data.priceNegotiable,
    bedrooms: isLand ? null : (data.bedrooms ?? null),
    bathrooms: isLand ? null : (data.bathrooms ?? null),
    areaSqft: data.areaSqft ?? null,
    landWidthFt: data.landWidthFt ?? null,
    landLengthFt: data.landLengthFt ?? null,
    floor: data.floor ?? null,
    hasLift: data.hasLift ?? null,
    ownershipDoc: isSale ? (data.ownershipDoc ?? null) : null,
    furnishing: isRent ? (data.furnishing ?? null) : null,
    advanceMonths: isRent ? (data.advanceMonths ?? null) : null,
    address: data.address.trim(),
  }
}
