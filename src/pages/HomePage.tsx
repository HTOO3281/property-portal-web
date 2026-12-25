import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, MapPin, Search } from 'lucide-react'
import { useCities, useListings } from '@/api/queries'
import { EmptyState } from '@/components/EmptyState'
import { ListingCard } from '@/components/ListingCard'
import { ListingCardSkeleton } from '@/components/ListingCardSkeleton'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  PROPERTY_TYPES,
  PROPERTY_TYPE_I18N,
  getCityLabel,
  getTownshipLabel,
} from '@/lib/constants'
import { useLanguage } from '@/context/language'
import type { PropertyType, Purpose } from '@/types/api'

const POPULAR_TOWNSHIP_SLUGS: Record<string, string[]> = {
  yangon: ['bahan', 'sanchaung', 'yankin', 'kamayut', 'pabedan', 'hlaing', 'tamwe', 'mayangon'],
  mandalay: ['chanayethazan', 'aungmyethazan', 'maha-aungmye', 'pyin-oo-lwin'],
}

export function HomePage() {
  const { language, t } = useLanguage()
  const navigate = useNavigate()
  const { data: cities = [] } = useCities()

  const [purpose, setPurpose] = useState<Purpose>('SALE')
  const [citySlug, setCitySlug] = useState<string>('all')
  const [townshipSlug, setTownshipSlug] = useState<string>('all')
  const [propertyType, setPropertyType] = useState<string>('all')
  const [query, setQuery] = useState('')

  const selectedCity = useMemo(
    () => cities.find((c) => c.slug === citySlug),
    [cities, citySlug],
  )
  const townships = selectedCity?.townships ?? []

  const saleQuery = useListings({ purpose: 'SALE', sort: 'newest', limit: 4 })
  const rentQuery = useListings({ purpose: 'RENT', sort: 'newest', limit: 4 })

  const handleCityChange = (val: string) => {
    setCitySlug(val)
    setTownshipSlug('all')
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (citySlug !== 'all') params.set('city', citySlug)
    if (townshipSlug !== 'all') params.set('township', townshipSlug)
    if (propertyType !== 'all') params.set('propertyType', propertyType)
    if (query.trim()) params.set('q', query.trim())
    const qs = params.toString()
    navigate(`/${purpose === 'SALE' ? 'buy' : 'rent'}${qs ? `?${qs}` : ''}`)
  }

  const popularTownships = useMemo(() => {
    return cities.map((city) => {
      const preferred = POPULAR_TOWNSHIP_SLUGS[city.slug] ?? []
      const matched = city.townships.filter((t) => preferred.includes(t.slug))
      return {
        city,
        townships: matched.length > 0 ? matched : city.townships.slice(0, 6),
      }
    })
  }, [cities])

  return (
    <div className="space-y-14 pb-14">
      {/* Hero Section */}
      <section className="border-b bg-gradient-to-b from-accent/60 to-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-3xl text-center space-y-3">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {t('home.heroTitle')}
            </h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              {t('home.heroSubtitle')}
            </p>
          </div>

          <Card className="mx-auto mt-8 max-w-4xl shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <Tabs
                value={purpose}
                onValueChange={(v) => setPurpose(v as Purpose)}
                className="mb-4"
              >
                <TabsList>
                  <TabsTrigger value="SALE">{t('home.tabBuy')}</TabsTrigger>
                  <TabsTrigger value="RENT">{t('home.tabRent')}</TabsTrigger>
                </TabsList>
              </Tabs>

              <form onSubmit={handleSearch} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
                <div className="lg:col-span-3">
                  <Select value={citySlug} onValueChange={handleCityChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('home.city')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('home.allCities')}</SelectItem>
                      {cities.map((c) => (
                        <SelectItem key={c.id} value={c.slug}>
                          {getCityLabel(c, language)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="lg:col-span-3">
                  <Select
                    value={townshipSlug}
                    onValueChange={setTownshipSlug}
                    disabled={citySlug === 'all'}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={
                          citySlug === 'all'
                            ? {
                                my: 'မြို့ကို အရင်ရွေးပါ',
                                en: 'Select city first',
                                ja: '先に都市を選択',
                              }[language]
                            : t('home.township')
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('home.allTownships')}</SelectItem>
                      {townships.map((tw) => (
                        <SelectItem key={tw.id} value={tw.slug}>
                          {getTownshipLabel(tw, language)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="lg:col-span-3">
                  <Select value={propertyType} onValueChange={setPropertyType}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('home.propertyType')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('home.allTypes')}</SelectItem>
                      {PROPERTY_TYPES.map((type: PropertyType) => (
                        <SelectItem key={type} value={type}>
                          {PROPERTY_TYPE_I18N[language][type]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="lg:col-span-3 flex gap-2">
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('home.searchBtn')}
                    className="flex-1"
                  />
                  <Button type="submit" className="shrink-0">
                    <Search className="size-4" />
                    <span className="sr-only sm:not-sr-only">{t('home.searchBtn')}</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Latest For Sale */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{t('home.latestSale')}</h2>
            <p className="text-sm text-muted-foreground">
              {
                {
                  my: 'မကြာသေးမီက အတည်ပြုထားသော အိမ်၊ ကွန်ဒိုနှင့် မြေကွက်များ',
                  en: 'Recently approved houses, condos, and land',
                  ja: '最近承認された住宅・コンドミニアム・土地',
                }[language]
              }
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/buy">
              {t('home.viewAll')} <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        {saleQuery.isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : saleQuery.data && saleQuery.data.data.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {saleQuery.data.data.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={t('home.noSaleListings')}
            description={
              {
                my: 'မကြာမီ ထပ်မံစစ်ဆေးကြည့်ပါ သို့မဟုတ် ပထမဆုံး အရောင်းကြော်ငြာ တင်လိုက်ပါ။',
                en: 'Check back soon or post the first sale listing.',
                ja: '近日中に再度ご確認いただくか、最初の売買物件を投稿してください。',
              }[language]
            }
          />
        )}
      </section>

      {/* Latest For Rent */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{t('home.latestRent')}</h2>
            <p className="text-sm text-muted-foreground">
              {
                {
                  my: 'ရန်ကုန်နှင့် မန္တလေးမြို့များရှိ လစဉ်အငှား အိမ်ခြံမြေများ',
                  en: 'Monthly rental properties in Yangon and Mandalay',
                  ja: 'ヤンゴン・マンダレーの月額賃貸物件',
                }[language]
              }
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/rent">
              {t('home.viewAll')} <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        {rentQuery.isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : rentQuery.data && rentQuery.data.data.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rentQuery.data.data.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={t('home.noRentListings')}
            description={
              {
                my: 'မကြာမီ ထပ်မံစစ်ဆေးကြည့်ပါ သို့မဟုတ် အငှားကြော်ငြာ တင်လိုက်ပါ။',
                en: 'Check back soon or post a rental listing.',
                ja: '近日中に再度ご確認いただくか、賃貸物件を投稿してください。',
              }[language]
            }
          />
        )}
      </section>

      {/* Browse by Popular Townships */}
      {popularTownships.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{t('home.browseTownships')}</h2>
            <p className="text-sm text-muted-foreground">
              {t('home.browseTownshipsDesc')}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {popularTownships.map(({ city, townships: list }) => (
              <Card key={city.id}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <MapPin className="size-4 text-primary" />
                      {getCityLabel(city, language)}
                    </h3>
                    <Link
                      to={`/buy?city=${city.slug}`}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {
                        {
                          my: `${getCityLabel(city, language)} အားလုံးကြည့်ရန်`,
                          en: `View all in ${getCityLabel(city, language)}`,
                          ja: `${getCityLabel(city, language)}をすべて見る`,
                        }[language]
                      }
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {list.map((tw) => (
                      <Button key={tw.id} asChild variant="outline" size="sm">
                        <Link to={`/buy?city=${city.slug}&township=${tw.slug}`}>
                          {getTownshipLabel(tw, language)}
                        </Link>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
