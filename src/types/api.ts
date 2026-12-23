/**
 * API types — mirror of SPEC.md Section 5 (REST API Contract).
 * Keep in sync with property-portal-api. No shared package by design.
 */

export type Role = 'USER' | 'AGENT' | 'ADMIN'
export type Purpose = 'SALE' | 'RENT'
export type PropertyType =
  | 'CONDO'
  | 'APARTMENT'
  | 'MINI_CONDO'
  | 'LANDED_HOUSE'
  | 'LAND'
  | 'SHOPHOUSE'
  | 'OFFICE'
  | 'WAREHOUSE'
export type OwnershipDoc = 'GRANT' | 'PERMIT' | 'FORM_7' | 'ANCESTRAL' | 'CONTRACT' | 'OTHER'
export type Furnishing = 'UNFURNISHED' | 'SEMI_FURNISHED' | 'FULLY_FURNISHED'
export type ListingStatus = 'PENDING' | 'ACTIVE' | 'REJECTED' | 'SOLD' | 'RENTED' | 'EXPIRED'
export type VerificationStatus = 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED'
export type ReportReason = 'SCAM' | 'WRONG_INFO' | 'ALREADY_SOLD' | 'DUPLICATE' | 'OTHER'
export type SortOption = 'newest' | 'price_asc' | 'price_desc'

/* ---------- Common ---------- */

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
}

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'INTERNAL'

export interface ApiErrorBody {
  error: {
    code: ErrorCode
    message: string
    details?: unknown[]
  }
}

/* ---------- Users ---------- */

export interface User {
  id: string
  email: string
  name: string
  phone: string
  viberPhone: string | null
  messengerUsername: string | null
  role: Role
  agentVerification: VerificationStatus
  agencyName: string | null
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface RegisterBody {
  email: string
  password: string
  name: string
  phone: string
}

export interface LoginBody {
  email: string
  password: string
}

export interface UpdateMeBody {
  name?: string
  phone?: string
  viberPhone?: string | null
  messengerUsername?: string | null
  agencyName?: string | null
}

export interface AgentVerificationBody {
  agencyName: string
}

export interface PublicUser {
  id: string
  name: string
  role: Role
  isVerifiedAgent: boolean
  agencyName: string | null
  activeListingCount: number
}

/* ---------- Locations ---------- */

export interface CityRef {
  id: number
  name: string
  slug: string
}

export interface TownshipRef {
  id: number
  name: string
  slug: string
}

export interface City extends CityRef {
  townships: TownshipRef[]
}

export interface TownshipWithCity extends TownshipRef {
  city: CityRef
}

/* ---------- Listings ---------- */

export interface CoverImage {
  url: string
  thumbUrl: string
}

export interface ListingImage {
  id: string
  url: string
  thumbUrl?: string
  position: number
}

export interface ListingOwnerSummary {
  id: string
  name: string
  isVerifiedAgent: boolean
}

export interface ListingCard {
  id: string
  title: string
  purpose: Purpose
  propertyType: PropertyType
  priceMmk: number
  priceNegotiable: boolean
  bedrooms: number | null
  bathrooms: number | null
  areaSqft: number | null
  township: TownshipWithCity
  coverImage: CoverImage | null
  owner: ListingOwnerSummary
  publishedAt: string | null
  /** Present on owner / admin lists (`/me/listings`, `/admin/listings`). */
  status?: ListingStatus
  rejectionReason?: string | null
  expiresAt?: string | null
  createdAt?: string
}

export interface ListingOwnerContact extends ListingOwnerSummary {
  phone: string | null
  viberPhone: string | null
  messengerUsername: string | null
  agencyName: string | null
}

export interface ListingDetail extends Omit<ListingCard, 'owner'> {
  description: string
  address: string
  landWidthFt: number | null
  landLengthFt: number | null
  floor: number | null
  hasLift: boolean | null
  ownershipDoc: OwnershipDoc | null
  furnishing: Furnishing | null
  advanceMonths: number | null
  images: ListingImage[]
  viewCount: number
  status: ListingStatus
  expiresAt: string | null
  rejectionReason?: string | null
  townshipId?: number
  ownerId?: string
  owner: ListingOwnerContact
}

export interface ListingSearchParams {
  purpose?: Purpose
  city?: string
  /** comma separated slugs */
  township?: string
  /** comma separated */
  propertyType?: string
  minPrice?: number
  maxPrice?: number
  minBedrooms?: number
  furnishing?: Furnishing
  q?: string
  sort?: SortOption
  page?: number
  limit?: number
}

export interface ListingWriteBody {
  townshipId: number
  purpose: Purpose
  propertyType: PropertyType
  title: string
  description: string
  priceMmk: number
  priceNegotiable: boolean
  bedrooms: number | null
  bathrooms: number | null
  areaSqft: number | null
  landWidthFt: number | null
  landLengthFt: number | null
  floor: number | null
  hasLift: boolean | null
  ownershipDoc: OwnershipDoc | null
  furnishing: Furnishing | null
  advanceMonths: number | null
  address: string
}

export interface ReportBody {
  reason: ReportReason
  note?: string
}

/* ---------- Admin ---------- */

export interface AgentRequest {
  id: string
  name: string
  email: string
  phone: string
  agencyName: string | null
  agentVerification: VerificationStatus
  role?: Role
  createdAt: string
  updatedAt?: string
}

export interface AdminReport {
  id: string
  listingId: string
  reporterId: string | null
  reason: ReportReason
  note: string | null
  resolved: boolean
  createdAt: string
  listing?: { id: string; title: string; status?: ListingStatus } | null
  reporter?: { id: string; name: string; email?: string } | null
}

export interface AdminStats {
  users: {
    total: number
    agents: number
  }
  listings: {
    total: number
    pending: number
    active: number
    rejected: number
    sold: number
    rented: number
    expired: number
  }
  reports: {
    pending: number
    total: number
  }
}
