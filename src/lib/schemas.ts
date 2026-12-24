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
    .max(max, `အများဆုံး စာလုံး ${max} လုံးသာ ထည့်သွင်းနိုင်ပါသည်`)
    .optional()
    .or(z.literal(''))

const optionalPhone = z
  .string()
  .trim()
  .refine((v) => v === '' || MM_PHONE_REGEX.test(v), {
    message: 'မှန်ကန်သော မြန်မာဖုန်းနံပါတ် ထည့်ပါ (ဥပမာ - 0912345678)',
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
      message: 'အပေါင်းကိန်းပြည့် ဖြစ်ရပါမည်',
    })
    .refine((n) => n === null || max === undefined || n <= max, {
      message: `အများဆုံး ${max} အထိသာ ထည့်နိုင်ပါသည်`,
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
      message: `0 မှ ${max} အတွင်း ကိန်းပြည့် ဖြစ်ရပါမည်`,
    })
}

/* ---------- Auth ---------- */

export const loginSchema = z.object({
  email: z.string().trim().email('မှန်ကန်သော အီးမေးလ်လိပ်စာ ထည့်ပါ'),
  password: z.string().min(1, 'စကားဝှက် ထည့်ရန် လိုအပ်ပါသည်'),
})
export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'အမည်သည် အနည်းဆုံး ၂ လုံး ရှိရပါမည်')
    .max(80, 'အမည်သည် အများဆုံး ၈၀ လုံးသာ ရှိရပါမည်'),
  email: z.string().trim().email('မှန်ကန်သော အီးမေးလ်လိပ်စာ ထည့်ပါ'),
  phone: z
    .string()
    .trim()
    .regex(MM_PHONE_REGEX, 'မှန်ကန်သော မြန်မာဖုန်းနံပါတ် ထည့်ပါ (ဥပမာ - 0912345678)'),
  password: z.string().min(8, 'စကားဝှက်သည် အနည်းဆုံး ၈ လုံး ရှိရပါမည်'),
})
export type RegisterFormValues = z.infer<typeof registerSchema>

/* ---------- Profile & Agent Verification ---------- */

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'အမည်သည် အနည်းဆုံး ၂ လုံး ရှိရပါမည်')
    .max(80, 'အမည်သည် အများဆုံး ၈၀ လုံးသာ ရှိရပါမည်'),
  phone: z
    .string()
    .trim()
    .regex(MM_PHONE_REGEX, 'မှန်ကန်သော မြန်မာဖုန်းနံပါတ် ထည့်ပါ (ဥပမာ - 0912345678)'),
  viberPhone: optionalPhone,
  messengerUsername: optionalTrimmed(80),
  agencyName: optionalTrimmed(100),
})
export type ProfileFormValues = z.infer<typeof profileSchema>

export const agentVerificationSchema = z.object({
  agencyName: z
    .string()
    .trim()
    .min(2, 'အကျိုးဆောင်လုပ်ငန်းအမည်သည် အနည်းဆုံး ၂ လုံး ရှိရပါမည်')
    .max(100, 'အကျိုးဆောင်လုပ်ငန်းအမည်သည် အများဆုံး ၁၀၀ လုံးသာ ရှိရပါမည်'),
})
export type AgentVerificationFormValues = z.infer<typeof agentVerificationSchema>

/* ---------- Report ---------- */

export const reportSchema = z.object({
  reason: z.enum(REPORT_REASONS as [ReportReason, ...ReportReason[]], {
    message: 'အကြောင်းပြချက် ရွေးချယ်ပါ',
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
    .min(10, 'ခေါင်းစဉ်သည် အနည်းဆုံး ၁၀ လုံး ရှိရပါမည်')
    .max(120, 'ခေါင်းစဉ်သည် အများဆုံး ၁၂၀ လုံးသာ ရှိရပါမည်'),
  description: z
    .string()
    .trim()
    .min(30, 'အသေးစိတ်ဖော်ပြချက်သည် အနည်းဆုံး ၃၀ လုံး ရှိရပါမည်')
    .max(5000, 'အသေးစိတ်ဖော်ပြချက်သည် အများဆုံး ၅၀၀၀ လုံးသာ ရှိရပါမည်'),
  priceLakhs: z
    .union([z.number(), z.string()])
    .transform((v) => (typeof v === 'number' ? v : Number(v)))
    .refine((n) => Number.isFinite(n) && n > 0, {
      message: 'စျေးနှုန်း (သိန်း) သည် 0 ထက် ကြီးရပါမည်',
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
    .refine((n) => Number.isInteger(n) && n > 0, { message: 'မြို့ ရွေးချယ်ပါ' }),
  townshipId: z
    .union([z.number(), z.string()])
    .transform((v) => Number(v))
    .refine((n) => Number.isInteger(n) && n > 0, { message: 'မြို့နယ် ရွေးချယ်ပါ' }),
  address: z
    .string()
    .trim()
    .min(3, 'လိပ်စာ / ရပ်ကွက် ထည့်ရန် လိုအပ်ပါသည်')
    .max(200, 'လိပ်စာသည် အများဆုံး ၂၀၀ လုံးသာ ရှိရပါမည်'),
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
          message: 'မြေကွက်ကြော်ငြာများတွင် အိပ်ခန်းအရေအတွက် မထည့်ရပါ',
        })
      }
      if (data.bathrooms !== null && data.bathrooms !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['bathrooms'],
          message: 'မြေကွက်ကြော်ငြာများတွင် ရေချိုးခန်းအရေအတွက် မထည့်ရပါ',
        })
      }
    }

    // SPEC Rule 8: ownershipDoc only allowed for SALE.
    if (data.purpose === 'RENT' && data.ownershipDoc) {
      ctx.addIssue({
        code: 'custom',
        path: ['ownershipDoc'],
        message: 'ပိုင်ဆိုင်မှုစာရွက်စာတမ်းသည် အရောင်းကြော်ငြာအတွက်သာ ဖြစ်ပါသည်',
      })
    }

    // SPEC Rule 8: advanceMonths / furnishing only allowed for RENT.
    if (data.purpose === 'SALE') {
      if (data.furnishing) {
        ctx.addIssue({
          code: 'custom',
          path: ['furnishing'],
          message: 'ပရိဘောဂအခြေအနေသည် အငှားကြော်ငြာအတွက်သာ ဖြစ်ပါသည်',
        })
      }
      if (data.advanceMonths !== null && data.advanceMonths !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['advanceMonths'],
          message: 'ကြိုတင်လပေးချေမှုသည် အငှားကြော်ငြာအတွက်သာ ဖြစ်ပါသည်',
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
