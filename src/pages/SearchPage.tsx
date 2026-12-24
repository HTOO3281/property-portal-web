import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react'
import { useCities, useListings } from '@/api/queries'
import { EmptyState } from '@/components/EmptyState'
import { ListingCard } from '@/components/ListingCard'
import { ListingCardSkeleton } from '@/components/ListingCardSkeleton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  FURNISHINGS,
  FURNISHING_LABELS,
  PAGE_SIZE,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
  SORT_LABELS,
  getCityLabel,
  getTownshipLabel,
} from '@/lib/constants'
import { lakhsToMmk, mmkToLakhs } from '@/lib/format'
import type { Furnishing, ListingSearchParams, PropertyType, Purpose, SortOption } from '@/types/api'

interface FilterPanelProps {
  purpose: Purpose
  searchParams: URLSearchParams
  onUpdate: (updates: Record<string, string | null>) => void
  onClearAll: () => void
}

function FilterPanel({ purpose, searchParams, onUpdate, onClearAll }: FilterPanelProps) {
  const { data: cities = [] } = useCities()
  const citySlug = searchParams.get('city') ?? ''
  const selectedTownships = (searchParams.get('township') ?? '').split(',').filter(Boolean)
  const selectedTypes = (searchParams.get('propertyType') ?? '').split(',').filter(Boolean)
  const minBedrooms = searchParams.get('minBedrooms') ?? ''
  const furnishing = searchParams.get('furnishing') ?? ''
  const q = searchParams.get('q') ?? ''

  const minMmk = searchParams.get('minPrice')
  const maxMmk = searchParams.get('maxPrice')
  const [minLakhsInput, setMinLakhsInput] = useState(() =>
    minMmk ? String(mmkToLakhs(Number(minMmk))) : '',
  )
  const [maxLakhsInput, setMaxLakhsInput] = useState(() =>
    maxMmk ? String(mmkToLakhs(Number(maxMmk))) : '',
  )
  const [qInput, setQInput] = useState(q)

  const selectedCity = useMemo(
    () => cities.find((c) => c.slug === citySlug),
    [cities, citySlug],
  )

  const toggleMulti = (key: 'township' | 'propertyType', current: string[], value: string) => {
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    onUpdate({ [key]: next.length > 0 ? next.join(',') : null, page: '1' })
  }

  const applyPrice = () => {
    const minVal = minLakhsInput.trim() ? Number(minLakhsInput) : null
    const maxVal = maxLakhsInput.trim() ? Number(maxLakhsInput) : null
    onUpdate({
      minPrice: minVal && minVal > 0 ? String(lakhsToMmk(minVal)) : null,
      maxPrice: maxVal && maxVal > 0 ? String(lakhsToMmk(maxVal)) : null,
      page: '1',
    })
  }

  const applyKeyword = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdate({ q: qInput.trim() || null, page: '1' })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-base">စစ်ထုတ်မှုများ</h2>
        <Button variant="ghost" size="sm" onClick={onClearAll} className="h-auto px-2 py-1 text-xs">
          အားလုံးရှင်းမည်
        </Button>
      </div>

      {/* Keyword */}
      <form onSubmit={applyKeyword} className="space-y-2">
        <Label htmlFor="filter-q">ရှာဖွေရန် စကားလုံး</Label>
        <div className="flex gap-2">
          <Input
            id="filter-q"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="ခေါင်းစဉ်၊ လမ်း၊ ရပ်ကွက်..."
          />
          <Button type="submit" size="sm" variant="secondary">
            ရှာ
          </Button>
        </div>
      </form>

      {/* City */}
      <div className="space-y-2">
        <Label>မြို့</Label>
        <Select
          value={citySlug || 'all'}
          onValueChange={(val) =>
            onUpdate({ city: val === 'all' ? null : val, township: null, page: '1' })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="မြို့အားလုံး" />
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

      {/* Townships (when city selected) */}
      {selectedCity && (
        <div className="space-y-2">
          <Label>မြို့နယ်များ ({getCityLabel(selectedCity)})</Label>
          <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border p-2.5">
            {selectedCity.townships.map((t) => (
              <label key={t.id} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox
                  checked={selectedTownships.includes(t.slug)}
                  onCheckedChange={() => toggleMulti('township', selectedTownships, t.slug)}
                />
                <span>{getTownshipLabel(t)}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Property Type */}
      <div className="space-y-2">
        <Label>အိမ်ခြံမြေ အမျိုးအစား</Label>
        <div className="space-y-2">
          {PROPERTY_TYPES.map((type: PropertyType) => (
            <label key={type} className="flex items-center gap-2 text-sm cursor-pointer">
              <Checkbox
                checked={selectedTypes.includes(type)}
                onCheckedChange={() => toggleMulti('propertyType', selectedTypes, type)}
              />
              <span>{PROPERTY_TYPE_LABELS[type]}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price in Lakhs */}
      <div className="space-y-2">
        <Label>စျေးနှုန်း (သိန်း{purpose === 'RENT' ? ' / လ' : ''})</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            step="any"
            placeholder="အနည်းဆုံး"
            value={minLakhsInput}
            onChange={(e) => setMinLakhsInput(e.target.value)}
          />
          <Input
            type="number"
            min="0"
            step="any"
            placeholder="အများဆုံး"
            value={maxLakhsInput}
            onChange={(e) => setMaxLakhsInput(e.target.value)}
          />
        </div>
        <Button type="button" size="sm" variant="secondary" className="w-full" onClick={applyPrice}>
          စျေးနှုန်းဖြင့် ရှာမည်
        </Button>
      </div>

      {/* Min Bedrooms */}
      <div className="space-y-2">
        <Label>အနည်းဆုံး အိပ်ခန်းအရေအတွက်</Label>
        <Select
          value={minBedrooms || 'any'}
          onValueChange={(val) => onUpdate({ minBedrooms: val === 'any' ? null : val, page: '1' })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="အားလုံး" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">အားလုံး</SelectItem>
            {[1, 2, 3, 4, 5].map((n) => (
              <SelectItem key={n} value={String(n)}>
                {n}+ ခန်း
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Furnishing (Rent) */}
      {purpose === 'RENT' && (
        <div className="space-y-2">
          <Label>ပရိဘောဂ အခြေအနေ</Label>
          <Select
            value={furnishing || 'any'}
            onValueChange={(val) => onUpdate({ furnishing: val === 'any' ? null : val, page: '1' })}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="အားလုံး" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">အားလုံး</SelectItem>
              {FURNISHINGS.map((f: Furnishing) => (
                <SelectItem key={f} value={f}>
                  {FURNISHING_LABELS[f]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  )
}

export function SearchPage({ purpose }: { purpose: Purpose }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const sort = (searchParams.get('sort') as SortOption) || 'newest'
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const queryParams: ListingSearchParams = useMemo(() => {
    const minP = searchParams.get('minPrice')
    const maxP = searchParams.get('maxPrice')
    const minBed = searchParams.get('minBedrooms')
    return {
      purpose,
      city: searchParams.get('city') || undefined,
      township: searchParams.get('township') || undefined,
      propertyType: searchParams.get('propertyType') || undefined,
      minPrice: minP ? Number(minP) : undefined,
      maxPrice: maxP ? Number(maxP) : undefined,
      minBedrooms: minBed ? Number(minBed) : undefined,
      furnishing: (searchParams.get('furnishing') as Furnishing) || undefined,
      q: searchParams.get('q') || undefined,
      sort,
      page,
      limit: PAGE_SIZE,
    }
  }, [purpose, searchParams, sort, page])

  const { data, isLoading, isFetching } = useListings(queryParams)

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null || v === '') next.delete(k)
      else next.set(k, v)
    })
    setSearchParams(next)
  }

  const clearAll = () => {
    setSearchParams({})
  }

  const activeFilterCount = ['city', 'township', 'propertyType', 'minPrice', 'maxPrice', 'minBedrooms', 'furnishing', 'q'].filter(
    (k) => searchParams.has(k),
  ).length

  const total = data?.meta.total ?? 0
  const totalPages = data?.meta.totalPages ?? 1

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {purpose === 'SALE' ? 'အရောင်း အိမ်ခြံမြေများ' : 'အငှား အိမ်ခြံမြေများ'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isLoading ? 'ရှာဖွေနေသည်...' : `ကြော်ငြာ ${total} ခု တွေ့ရှိပါသည်`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Mobile filter sheet */}
          <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="lg:hidden">
                <SlidersHorizontal className="size-4" />
                စစ်ထုတ်ရန်
                {activeFilterCount > 0 && (
                  <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto p-5">
              <SheetHeader className="p-0 pb-4">
                <SheetTitle>အိမ်ခြံမြေ စစ်ထုတ်ရန်</SheetTitle>
              </SheetHeader>
              <FilterPanel
                purpose={purpose}
                searchParams={searchParams}
                onUpdate={updateParams}
                onClearAll={clearAll}
              />
            </SheetContent>
          </Sheet>

          <Select
            value={sort}
            onValueChange={(val) => updateParams({ sort: val, page: '1' })}
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="စီရန်" />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {SORT_LABELS[opt]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {Array.from(searchParams.entries())
            .filter(([k]) => !['sort', 'page'].includes(k))
            .map(([k, v]) => (
              <Badge key={k} variant="secondary" className="gap-1 pr-1">
                <span className="capitalize">{k}:</span> {v}
                <button
                  type="button"
                  onClick={() => updateParams({ [k]: null, page: '1' })}
                  className="ml-0.5 rounded-full p-0.5 hover:bg-muted"
                  aria-label={`Remove ${k} filter`}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-xl border bg-card p-5">
            <FilterPanel
              purpose={purpose}
              searchParams={searchParams}
              onUpdate={updateParams}
              onClearAll={clearAll}
            />
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9 space-y-6">
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          ) : data && data.data.length > 0 ? (
            <>
              <div
                className={`grid gap-5 sm:grid-cols-2 xl:grid-cols-3 transition-opacity ${
                  isFetching ? 'opacity-70' : 'opacity-100'
                }`}
              >
                {data.data.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateParams({ page: String(page - 1) })}
                  >
                    <ChevronLeft className="size-4" />
                    ရှေ့သို့
                  </Button>
                  <span className="px-3 text-sm text-muted-foreground">
                    စာမျက်နှာ {page} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => updateParams({ page: String(page + 1) })}
                  >
                    နောက်သို့
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              title="ကိုက်ညီသော ကြော်ငြာ မတွေ့ပါ"
              description="ရလဒ်များ ပိုမိုမြင်တွေ့နိုင်ရန် စစ်ထုတ်မှုများကို ပြောင်းလဲကြည့်ပါ။"
              action={
                activeFilterCount > 0 ? (
                  <Button variant="outline" onClick={clearAll}>
                    စစ်ထုတ်မှုအားလုံး ရှင်းမည်
                  </Button>
                ) : undefined
              }
            />
          )}
        </div>
      </div>
    </div>
  )
}
