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
  PROPERTY_TYPE_LABELS,
  getCityLabel,
  getTownshipLabel,
} from '@/lib/constants'
import type { PropertyType, Purpose } from '@/types/api'

const POPULAR_TOWNSHIP_SLUGS: Record<string, string[]> = {
  yangon: ['bahan', 'sanchaung', 'yankin', 'kamayut', 'pabedan', 'hlaing', 'tamwe', 'mayangon'],
  mandalay: ['chanayethazan', 'aungmyethazan', 'maha-aungmye', 'pyin-oo-lwin'],
}

export function HomePage() {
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
              ရန်ကုန်နှင့် မန္တလေးရှိ သင့်အိမ်ခြံမြေကို ရှာဖွေပါ
            </h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              ကွန်ဒို၊ လုံးချင်းအိမ်၊ တိုက်ခန်းနှင့် မြေကွက်များကို သိန်း (MMK) စျေးနှုန်းဖြင့် ပွင့်လင်းမြင်သာစွာ ရှာဖွေနိုင်ပါသည်။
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
                  <TabsTrigger value="SALE">ဝယ်မည်</TabsTrigger>
                  <TabsTrigger value="RENT">ငှားမည်</TabsTrigger>
                </TabsList>
              </Tabs>

              <form onSubmit={handleSearch} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
                <div className="lg:col-span-3">
                  <Select value={citySlug} onValueChange={handleCityChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="မြို့" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">မြို့အားလုံး</SelectItem>
                      {cities.map((c) => (
                        <SelectItem key={c.id} value={c.slug}>
                          {getCityLabel(c)}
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
                      <SelectValue placeholder={citySlug === 'all' ? 'မြို့ကို အရင်ရွေးပါ' : 'မြို့နယ်'} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">မြို့နယ်အားလုံး</SelectItem>
                      {townships.map((t) => (
                        <SelectItem key={t.id} value={t.slug}>
                          {getTownshipLabel(t)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="lg:col-span-3">
                  <Select value={propertyType} onValueChange={setPropertyType}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="အမျိုးအစား" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">အမျိုးအစားအားလုံး</SelectItem>
                      {PROPERTY_TYPES.map((type: PropertyType) => (
                        <SelectItem key={type} value={type}>
                          {PROPERTY_TYPE_LABELS[type]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="lg:col-span-3 flex gap-2">
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="ရှာဖွေရန်"
                    className="flex-1"
                  />
                  <Button type="submit" className="shrink-0">
                    <Search className="size-4" />
                    <span className="sr-only sm:not-sr-only">ရှာမည်</span>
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
            <h2 className="text-2xl font-bold tracking-tight">နောက်ဆုံးရ အရောင်းကြော်ငြာများ</h2>
            <p className="text-sm text-muted-foreground">မကြာသေးမီက အတည်ပြုထားသော အိမ်၊ ကွန်ဒိုနှင့် မြေကွက်များ</p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/buy">
              အားလုံးကြည့်ရန် <ArrowRight className="size-4" />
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
            title="အရောင်းကြော်ငြာ မရှိသေးပါ"
            description="မကြာမီ ထပ်မံစစ်ဆေးကြည့်ပါ သို့မဟုတ် ပထမဆုံး အရောင်းကြော်ငြာ တင်လိုက်ပါ။"
          />
        )}
      </section>

      {/* Latest For Rent */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">နောက်ဆုံးရ အငှားကြော်ငြာများ</h2>
            <p className="text-sm text-muted-foreground">ရန်ကုန်နှင့် မန္တလေးမြို့များရှိ လစဉ်အငှား အိမ်ခြံမြေများ</p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/rent">
              အားလုံးကြည့်ရန် <ArrowRight className="size-4" />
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
            title="အငှားကြော်ငြာ မရှိသေးပါ"
            description="မကြာမီ ထပ်မံစစ်ဆေးကြည့်ပါ သို့မဟုတ် အငှားကြော်ငြာ တင်လိုက်ပါ။"
          />
        )}
      </section>

      {/* Browse by Popular Townships */}
      {popularTownships.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">လူကြိုက်များသော မြို့နယ်များအလိုက် ရှာဖွေရန်</h2>
            <p className="text-sm text-muted-foreground">
              လူကြိုက်များသော မြို့နယ်များရှိ ကြော်ငြာများကို တိုက်ရိုက်ကြည့်ရှုပါ
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {popularTownships.map(({ city, townships: list }) => (
              <Card key={city.id}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <MapPin className="size-4 text-primary" />
                      {getCityLabel(city)}
                    </h3>
                    <Link
                      to={`/buy?city=${city.slug}`}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {getCityLabel(city)} အားလုံးကြည့်ရန်
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {list.map((t) => (
                      <Button key={t.id} asChild variant="outline" size="sm">
                        <Link to={`/buy?city=${city.slug}&township=${t.slug}`}>
                          {getTownshipLabel(t)}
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
