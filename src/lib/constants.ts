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
  SALE: 'အရောင်း',
  RENT: 'အငှား',
}

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  CONDO: 'ကွန်ဒို',
  APARTMENT: 'တိုက်ခန်း',
  MINI_CONDO: 'မီနီကွန်ဒို',
  LANDED_HOUSE: 'လုံးချင်းအိမ်',
  LAND: 'မြေကွက်',
  SHOPHOUSE: 'ဆိုင်ခန်းတွဲအိမ်',
  OFFICE: 'ရုံးခန်း',
  WAREHOUSE: 'ဂိုဒေါင်',
}
export const PROPERTY_TYPES = Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[]

export const OWNERSHIP_DOC_LABELS: Record<OwnershipDoc, string> = {
  GRANT: 'ဂရန်မြေ',
  PERMIT: 'ပါမစ်မြေ',
  FORM_7: 'ပုံစံ (၇)',
  ANCESTRAL: 'ဘိုးဘွားပိုင်',
  CONTRACT: 'စာချုပ်',
  OTHER: 'အခြား',
}
export const OWNERSHIP_DOCS = Object.keys(OWNERSHIP_DOC_LABELS) as OwnershipDoc[]

export const FURNISHING_LABELS: Record<Furnishing, string> = {
  UNFURNISHED: 'ပရိဘောဂ မပါ',
  SEMI_FURNISHED: 'ပရိဘောဂ တစ်စိတ်တစ်ပိုင်းပါ',
  FULLY_FURNISHED: 'ပရိဘောဂ အပြည့်အစုံပါ',
}
export const FURNISHINGS = Object.keys(FURNISHING_LABELS) as Furnishing[]

export const STATUS_LABELS: Record<ListingStatus, string> = {
  PENDING: 'စိစစ်ဆဲ',
  ACTIVE: 'တင်ထားဆဲ',
  REJECTED: 'ငြင်းပယ်ခံရ',
  SOLD: 'ရောင်းပြီး',
  RENTED: 'ငှားပြီး',
  EXPIRED: 'သက်တမ်းကုန်',
}
export const LISTING_STATUSES = Object.keys(STATUS_LABELS) as ListingStatus[]

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  SCAM: 'လိမ်လည်မှု / မသင်္ကာဖွယ်',
  WRONG_INFO: 'အချက်အလက် မှားယွင်းမှု',
  ALREADY_SOLD: 'ရောင်းပြီး / ငှားပြီးဖြစ်နေခြင်း',
  DUPLICATE: 'ကြော်ငြာ ထပ်နေခြင်း',
  OTHER: 'အခြား',
}
export const REPORT_REASONS = Object.keys(REPORT_REASON_LABELS) as ReportReason[]

export const SORT_LABELS: Record<SortOption, string> = {
  newest: 'အသစ်ဆုံး',
  price_asc: 'စျေးနှုန်း: နည်းမှ များသို့',
  price_desc: 'စျေးနှုန်း: များမှ နည်းသို့',
}

/** Property types that have no bedrooms/bathrooms. */
export const NO_ROOMS_TYPES: PropertyType[] = ['LAND']
/** Property types that typically have plot dimensions. */
export const PLOT_TYPES: PropertyType[] = ['LAND', 'LANDED_HOUSE']

export const MAX_IMAGES = 10
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const PAGE_SIZE = 12

export const CITY_MM_LABELS: Record<string, string> = {
  yangon: 'ရန်ကုန်',
  mandalay: 'မန္တလေး',
}

export const TOWNSHIP_MM_LABELS: Record<string, string> = {
  // Yangon (33)
  ahlone: 'အလုံ',
  bahan: 'ဗဟန်း',
  botahtaung: 'ဗိုလ်တထောင်',
  dagon: 'ဒဂုံ',
  'dagon-seikkan': 'ဒဂုံဆိပ်ကမ်း',
  dawbon: 'ဒေါပုံ',
  'east-dagon': 'ဒဂုံမြို့သစ် (အရှေ့ပိုင်း)',
  hlaing: 'လှိုင်',
  hlaingthaya: 'လှိုင်သာယာ',
  insein: 'အင်းစိန်',
  kamayut: 'ကမာရွတ်',
  kyauktada: 'ကျောက်တံတား',
  kyimyindaing: 'ကြည့်မြင်တိုင်',
  lanmadaw: 'လမ်းမတော်',
  latha: 'လသာ',
  mayangon: 'မရမ်းကုန်း',
  mingaladon: 'မင်္ဂလာဒုံ',
  'mingala-taungnyunt': 'မင်္ဂလာတောင်ညွန့်',
  'north-dagon': 'ဒဂုံမြို့သစ် (မြောက်ပိုင်း)',
  'north-okkalapa': 'မြောက်ဥက္ကလာပ',
  pabedan: 'ပန်းဘဲတန်း',
  pazundaung: 'ပုဇွန်တောင်',
  sanchaung: 'စမ်းချောင်း',
  seikkan: 'ဆိပ်ကမ်း',
  shwepyitha: 'ရွှေပြည်သာ',
  'south-dagon': 'ဒဂုံမြို့သစ် (တောင်ပိုင်း)',
  'south-okkalapa': 'တောင်ဥက္ကလာပ',
  tamwe: 'တာမွေ',
  thaketa: 'သာကေတ',
  thingangyun: 'သင်္ဃန်းကျွန်း',
  yankin: 'ရန်ကင်း',
  dala: 'ဒလ',
  hlegu: 'လှည်းကူး',
  // Mandalay (8)
  aungmyethazan: 'အောင်မြေသာစံ',
  chanayethazan: 'ချမ်းအေးသာစံ',
  chanmyathazi: 'ချမ်းမြသာစည်',
  'maha-aungmye': 'မဟာအောင်မြေ',
  pyigyidagun: 'ပြည်ကြီးတံခွန်',
  amarapura: 'အမရပူရ',
  patheingyi: 'ပုသိမ်ကြီး',
  'pyin-oo-lwin': 'ပြင်ဦးလွင်',
}

export function getCityLabel(city: { slug: string; name: string }): string {
  return CITY_MM_LABELS[city.slug] ?? city.name
}

export function getTownshipLabel(township: { slug: string; name: string }): string {
  return TOWNSHIP_MM_LABELS[township.slug] ?? township.name
}
