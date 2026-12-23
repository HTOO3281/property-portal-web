import type {
  Furnishing,
  ListingStatus,
  OwnershipDoc,
  PropertyType,
  Purpose,
  ReportReason,
  SortOption,
} from '@/types/api'

export const PURPOSE_LABELS: Record<Purpose, string> = {
  SALE: 'For Sale',
  RENT: 'For Rent',
}

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  CONDO: 'Condo',
  APARTMENT: 'Apartment',
  MINI_CONDO: 'Mini Condo',
  LANDED_HOUSE: 'Landed House',
  LAND: 'Land',
  SHOPHOUSE: 'Shophouse',
  OFFICE: 'Office',
  WAREHOUSE: 'Warehouse',
}
export const PROPERTY_TYPES = Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[]

export const OWNERSHIP_DOC_LABELS: Record<OwnershipDoc, string> = {
  GRANT: 'Grant (ဂရန်)',
  PERMIT: 'Permit',
  FORM_7: 'Form 7',
  ANCESTRAL: 'Ancestral',
  CONTRACT: 'Contract',
  OTHER: 'Other',
}
export const OWNERSHIP_DOCS = Object.keys(OWNERSHIP_DOC_LABELS) as OwnershipDoc[]

export const FURNISHING_LABELS: Record<Furnishing, string> = {
  UNFURNISHED: 'Unfurnished',
  SEMI_FURNISHED: 'Semi-furnished',
  FULLY_FURNISHED: 'Fully furnished',
}
export const FURNISHINGS = Object.keys(FURNISHING_LABELS) as Furnishing[]

export const STATUS_LABELS: Record<ListingStatus, string> = {
  PENDING: 'Pending',
  ACTIVE: 'Active',
  REJECTED: 'Rejected',
  SOLD: 'Sold',
  RENTED: 'Rented',
  EXPIRED: 'Expired',
}
export const LISTING_STATUSES = Object.keys(STATUS_LABELS) as ListingStatus[]

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  SCAM: 'Scam / fraud',
  WRONG_INFO: 'Wrong information',
  ALREADY_SOLD: 'Already sold / rented',
  DUPLICATE: 'Duplicate listing',
  OTHER: 'Other',
}
export const REPORT_REASONS = Object.keys(REPORT_REASON_LABELS) as ReportReason[]

export const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Newest',
  price_asc: 'Price: low to high',
  price_desc: 'Price: high to low',
}

/** Property types that have no bedrooms/bathrooms. */
export const NO_ROOMS_TYPES: PropertyType[] = ['LAND']
/** Property types that typically have plot dimensions. */
export const PLOT_TYPES: PropertyType[] = ['LAND', 'LANDED_HOUSE']

export const MAX_IMAGES = 10
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const PAGE_SIZE = 12
