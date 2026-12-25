import type { Language } from '@/lib/i18n'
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

export const PURPOSE_I18N: Record<Language, Record<Purpose, string>> = {
  my: PURPOSE_LABELS,
  en: { SALE: 'For Sale', RENT: 'For Rent' },
  ja: { SALE: '売買', RENT: '賃貸' },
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

export const PROPERTY_TYPE_I18N: Record<Language, Record<PropertyType, string>> = {
  my: PROPERTY_TYPE_LABELS,
  en: {
    CONDO: 'Condo',
    APARTMENT: 'Apartment',
    MINI_CONDO: 'Mini Condo',
    LANDED_HOUSE: 'Landed House',
    LAND: 'Land',
    SHOPHOUSE: 'Shophouse',
    OFFICE: 'Office',
    WAREHOUSE: 'Warehouse',
  },
  ja: {
    CONDO: 'コンドミニアム',
    APARTMENT: 'アパート',
    MINI_CONDO: 'ミニコンド',
    LANDED_HOUSE: '一戸建て',
    LAND: '土地',
    SHOPHOUSE: 'ショップハウス',
    OFFICE: 'オフィス',
    WAREHOUSE: '倉庫',
  },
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

export const OWNERSHIP_DOC_I18N: Record<Language, Record<OwnershipDoc, string>> = {
  my: OWNERSHIP_DOC_LABELS,
  en: {
    GRANT: 'Grant',
    PERMIT: 'Permit',
    FORM_7: 'Form 7',
    ANCESTRAL: 'Ancestral Land',
    CONTRACT: 'Contract',
    OTHER: 'Other',
  },
  ja: {
    GRANT: 'グラント（長期借地権）',
    PERMIT: 'パーミット（許可証）',
    FORM_7: 'フォーム7（農地権利書）',
    ANCESTRAL: '先祖伝来地',
    CONTRACT: '売買契約書',
    OTHER: 'その他',
  },
}

export const OWNERSHIP_DOCS = Object.keys(OWNERSHIP_DOC_LABELS) as OwnershipDoc[]

export const FURNISHING_LABELS: Record<Furnishing, string> = {
  UNFURNISHED: 'ပရိဘောဂ မပါ',
  SEMI_FURNISHED: 'ပရိဘောဂ တစ်စိတ်တစ်ပိုင်းပါ',
  FULLY_FURNISHED: 'ပရိဘောဂ အပြည့်အစုံပါ',
}

export const FURNISHING_I18N: Record<Language, Record<Furnishing, string>> = {
  my: FURNISHING_LABELS,
  en: {
    UNFURNISHED: 'Unfurnished',
    SEMI_FURNISHED: 'Semi-furnished',
    FULLY_FURNISHED: 'Fully furnished',
  },
  ja: {
    UNFURNISHED: '家具なし',
    SEMI_FURNISHED: '一部家具付き',
    FULLY_FURNISHED: '家具家電付き',
  },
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

export const STATUS_I18N: Record<Language, Record<ListingStatus, string>> = {
  my: STATUS_LABELS,
  en: {
    PENDING: 'Pending',
    ACTIVE: 'Active',
    REJECTED: 'Rejected',
    SOLD: 'Sold',
    RENTED: 'Rented',
    EXPIRED: 'Expired',
  },
  ja: {
    PENDING: '審査中',
    ACTIVE: '公開中',
    REJECTED: '却下',
    SOLD: '売却済み',
    RENTED: '賃貸済み',
    EXPIRED: '期限切れ',
  },
}

export const LISTING_STATUSES = Object.keys(STATUS_LABELS) as ListingStatus[]

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  SCAM: 'လိမ်လည်မှု / မသင်္ကာဖွယ်',
  WRONG_INFO: 'အချက်အလက် မှားယွင်းမှု',
  ALREADY_SOLD: 'ရောင်းပြီး / ငှားပြီးဖြစ်နေခြင်း',
  DUPLICATE: 'ကြော်ငြာ ထပ်နေခြင်း',
  OTHER: 'အခြား',
}

export const REPORT_REASON_I18N: Record<Language, Record<ReportReason, string>> = {
  my: REPORT_REASON_LABELS,
  en: {
    SCAM: 'Scam / Fraudulent',
    WRONG_INFO: 'Incorrect Information',
    ALREADY_SOLD: 'Already Sold / Rented',
    DUPLICATE: 'Duplicate Listing',
    OTHER: 'Other',
  },
  ja: {
    SCAM: '詐欺・不審な投稿',
    WRONG_INFO: '誤った情報',
    ALREADY_SOLD: '売却済み・成約済み',
    DUPLICATE: '重複投稿',
    OTHER: 'その他',
  },
}

export const REPORT_REASONS = Object.keys(REPORT_REASON_LABELS) as ReportReason[]

export const SORT_LABELS: Record<SortOption, string> = {
  newest: 'အသစ်ဆုံး',
  price_asc: 'စျေးနှုန်း: နည်းမှ များသို့',
  price_desc: 'စျေးနှုန်း: များမှ နည်းသို့',
}

export const SORT_I18N: Record<Language, Record<SortOption, string>> = {
  my: SORT_LABELS,
  en: {
    newest: 'Newest',
    price_asc: 'Price: Low to High',
    price_desc: 'Price: High to Low',
  },
  ja: {
    newest: '新着順',
    price_asc: '価格が安い順',
    price_desc: '価格が高い順',
  },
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

export const CITY_JA_LABELS: Record<string, string> = {
  yangon: 'ヤンゴン',
  mandalay: 'マンダレー',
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

export const TOWNSHIP_JA_LABELS: Record<string, string> = {
  ahlone: 'アロン',
  bahan: 'バハン',
  botahtaung: 'ボタタウン',
  dagon: 'ダゴン',
  'dagon-seikkan': 'ダゴン・セイッカン',
  dawbon: 'ドーボン',
  'east-dagon': '東ダゴン',
  hlaing: 'ライン',
  hlaingthaya: 'ラインタヤ',
  insein: 'インセイン',
  kamayut: 'カマユッ',
  kyauktada: 'チャウッターダー',
  kyimyindaing: 'チミンダイン',
  lanmadaw: 'ランマドー',
  latha: 'ラター',
  mayangon: 'マヤンゴン',
  mingaladon: 'ミンガラドン',
  'mingala-taungnyunt': 'ミンガラ・タウンニュン',
  'north-dagon': '北ダゴン',
  'north-okkalapa': '北オカラッパ',
  pabedan: 'パベダン',
  pazundaung: 'パズンダウン',
  sanchaung: 'サンチャウン',
  seikkan: 'セイッカン',
  shwepyitha: 'シュエピター',
  'south-dagon': '南ダゴン',
  'south-okkalapa': '南オカラッパ',
  tamwe: 'タムウェ',
  thaketa: 'タケタ',
  thingangyun: 'ティンガンジュン',
  yankin: 'ヤンキン',
  dala: 'ダラ',
  hlegu: 'レグー',
  aungmyethazan: 'アウンミェタザン',
  chanayethazan: 'チャンエータザン',
  chanmyathazi: 'チャンミャタジー',
  'maha-aungmye': 'マハ・アウンミェ',
  pyigyidagun: 'ピージータグン',
  amarapura: 'アマラプラ',
  patheingyi: 'パテインジー',
  'pyin-oo-lwin': 'ピンウールィン',
}

export function getCityLabel(city: { slug: string; name: string }, lang: Language = 'my'): string {
  if (lang === 'en') return city.name
  if (lang === 'ja') return CITY_JA_LABELS[city.slug] ?? city.name
  return CITY_MM_LABELS[city.slug] ?? city.name
}

export function getTownshipLabel(
  township: { slug: string; name: string },
  lang: Language = 'my',
): string {
  if (lang === 'en') return township.name
  if (lang === 'ja') return TOWNSHIP_JA_LABELS[township.slug] ?? township.name
  return TOWNSHIP_MM_LABELS[township.slug] ?? township.name
}
