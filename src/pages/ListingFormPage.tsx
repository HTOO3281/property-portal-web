import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Trash2,
} from 'lucide-react'
import { listingsApi } from '@/api/endpoints'
import { useCities, useListing } from '@/api/queries'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { assetUrl, getErrorMessage } from '@/lib/api-client'
import {
  ACCEPTED_IMAGE_TYPES,
  FURNISHINGS,
  FURNISHING_LABELS,
  MAX_IMAGES,
  MAX_IMAGE_BYTES,
  NO_ROOMS_TYPES,
  OWNERSHIP_DOCS,
  OWNERSHIP_DOC_LABELS,
  PLOT_TYPES,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
  PURPOSE_LABELS,
  getCityLabel,
  getTownshipLabel,
} from '@/lib/constants'
import { formatLakhs, formatMmk, lakhsToMmk, mmkToLakhs } from '@/lib/format'
import {
  listingFormSchema,
  toListingWriteBody,
  type ListingFormValues,
} from '@/lib/schemas'
import type { ListingImage, PropertyType, Purpose } from '@/types/api'

const STEPS = ['အခြေခံ', 'အသေးစိတ်', 'တည်နေရာ', 'ဓာတ်ပုံများ', 'ပြန်လည်စစ်ဆေး'] as const

const STEP_FIELDS: Record<number, Array<keyof ListingFormValues>> = {
  0: ['purpose', 'propertyType', 'title', 'description', 'priceLakhs', 'priceNegotiable'],
  1: [
    'bedrooms',
    'bathrooms',
    'areaSqft',
    'landWidthFt',
    'landLengthFt',
    'floor',
    'hasLift',
    'ownershipDoc',
    'furnishing',
    'advanceMonths',
  ],
  2: ['cityId', 'townshipId', 'address'],
}

interface PendingPhoto {
  file: File
  previewUrl: string
}

export function ListingFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: cities = [], isLoading: citiesLoading } = useCities()
  const { data: existing, isLoading: listingLoading } = useListing(id)

  const [step, setStep] = useState(0)
  const [existingImages, setExistingImages] = useState<ListingImage[]>([])
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([])
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      purpose: 'SALE',
      propertyType: 'CONDO',
      title: '',
      description: '',
      priceLakhs: '',
      priceNegotiable: false,
      bedrooms: null,
      bathrooms: null,
      areaSqft: null,
      landWidthFt: null,
      landLengthFt: null,
      floor: null,
      hasLift: null,
      ownershipDoc: null,
      furnishing: null,
      advanceMonths: null,
      cityId: '',
      townshipId: '',
      address: '',
    },
  })

  // Populate form when editing
  useEffect(() => {
    if (!isEdit || !existing || cities.length === 0) return
    const cityId =
      existing.township?.city?.id ??
      cities.find((c) => c.townships.some((t) => t.id === existing.townshipId))?.id ??
      ''

    form.reset({
      purpose: existing.purpose,
      propertyType: existing.propertyType,
      title: existing.title,
      description: existing.description,
      priceLakhs: mmkToLakhs(existing.priceMmk),
      priceNegotiable: existing.priceNegotiable,
      bedrooms: existing.bedrooms,
      bathrooms: existing.bathrooms,
      areaSqft: existing.areaSqft,
      landWidthFt: existing.landWidthFt,
      landLengthFt: existing.landLengthFt,
      floor: existing.floor,
      hasLift: existing.hasLift,
      ownershipDoc: existing.ownershipDoc,
      furnishing: existing.furnishing,
      advanceMonths: existing.advanceMonths,
      cityId: cityId ? String(cityId) : '',
      townshipId: String(existing.township?.id ?? existing.townshipId ?? ''),
      address: existing.address,
    })
    setExistingImages(existing.images ?? [])
  }, [isEdit, existing, cities, form])

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      pendingPhotos.forEach((p) => URL.revokeObjectURL(p.previewUrl))
    }
  }, [pendingPhotos])

  const purpose = form.watch('purpose') as Purpose
  const propertyType = form.watch('propertyType') as PropertyType
  const cityId = form.watch('cityId')
  const priceLakhs = form.watch('priceLakhs')

  const isLand = NO_ROOMS_TYPES.includes(propertyType)
  const isPlotType = PLOT_TYPES.includes(propertyType)
  const isMultiFloor = propertyType !== 'LAND' && propertyType !== 'LANDED_HOUSE'

  const selectedCity = useMemo(
    () => cities.find((c) => String(c.id) === String(cityId)),
    [cities, cityId],
  )

  const handlePurposeChange = (next: Purpose) => {
    form.setValue('purpose', next)
    if (next === 'SALE') {
      form.setValue('furnishing', null)
      form.setValue('advanceMonths', null)
    } else {
      form.setValue('ownershipDoc', null)
    }
  }

  const handlePropertyTypeChange = (next: PropertyType) => {
    form.setValue('propertyType', next)
    if (NO_ROOMS_TYPES.includes(next)) {
      form.setValue('bedrooms', null)
      form.setValue('bathrooms', null)
    }
  }

  const handleNext = async () => {
    const fields = STEP_FIELDS[step]
    if (fields) {
      const valid = await form.trigger(fields)
      if (!valid) return
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1))
  }

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const currentCount = isEdit ? existingImages.length : pendingPhotos.length
    const remaining = MAX_IMAGES - currentCount
    if (remaining <= 0) {
      toast.error(`အများဆုံး ဓာတ်ပုံ ${MAX_IMAGES} ပုံသာ တင်နိုင်ပါသည်။`)
      return
    }

    const validFiles: File[] = []
    for (const file of Array.from(files).slice(0, remaining)) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name}: JPG, PNG နှင့် WebP ဓာတ်ပုံများသာ တင်နိုင်ပါသည်။`)
        continue
      }
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(`${file.name}: 5 MB ထက် ကျော်လွန်နေပါသည်။`)
        continue
      }
      validFiles.push(file)
    }
    if (validFiles.length === 0) return

    if (isEdit && id) {
      try {
        setUploadProgress(0)
        const res = await listingsApi.uploadImages(id, validFiles, setUploadProgress)
        const updatedImages = Array.isArray(res)
          ? res
          : 'images' in res
            ? res.images
            : existingImages
        setExistingImages(updatedImages)
        toast.success('ဓာတ်ပုံများ တင်ပြီးပါပြီ။')
        queryClient.invalidateQueries({ queryKey: ['listing', id] })
      } catch (err) {
        toast.error(getErrorMessage(err))
      } finally {
        setUploadProgress(null)
      }
    } else {
      setPendingPhotos((prev) => [
        ...prev,
        ...validFiles.map((file) => ({ file, previewUrl: URL.createObjectURL(file) })),
      ])
    }
  }

  const removePendingPhoto = (idx: number) => {
    setPendingPhotos((prev) => {
      const target = prev[idx]
      if (target) URL.revokeObjectURL(target.previewUrl)
      return prev.filter((_, i) => i !== idx)
    })
  }

  const movePendingPhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    if (target < 0 || target >= pendingPhotos.length) return
    setPendingPhotos((prev) => {
      const copy = [...prev]
      ;[copy[idx], copy[target]] = [copy[target], copy[idx]]
      return copy
    })
  }

  const deleteExistingPhoto = async (imageId: string) => {
    if (!id) return
    try {
      await listingsApi.deleteImage(id, imageId)
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId))
      toast.success('ဓာတ်ပုံကို ဖယ်ရှားပြီးပါပြီ။')
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const moveExistingPhoto = async (idx: number, dir: -1 | 1) => {
    if (!id) return
    const target = idx + dir
    if (target < 0 || target >= existingImages.length) return
    const reordered = [...existingImages]
    ;[reordered[idx], reordered[target]] = [reordered[target], reordered[idx]]
    setExistingImages(reordered)
    try {
      await listingsApi.reorderImages(
        id,
        reordered.map((img) => img.id),
      )
    } catch (err) {
      toast.error(getErrorMessage(err))
      setExistingImages(existingImages)
    }
  }

  const onSubmit = form.handleSubmit(async (parsed) => {
    setIsSubmitting(true)
    try {
      const payload = toListingWriteBody(parsed as unknown as Parameters<typeof toListingWriteBody>[0])
      if (isEdit && id) {
        await listingsApi.update(id, payload)
        queryClient.invalidateQueries({ queryKey: ['my-listings'] })
        queryClient.invalidateQueries({ queryKey: ['listing', id] })
        toast.success('ကြော်ငြာကို ပြင်ဆင်ပြီးပါပြီ။')
        navigate('/dashboard')
      } else {
        const created = await listingsApi.create(payload)
        if (pendingPhotos.length > 0) {
          setUploadProgress(0)
          await listingsApi.uploadImages(
            created.id,
            pendingPhotos.map((p) => p.file),
            setUploadProgress,
          )
        }
        queryClient.invalidateQueries({ queryKey: ['my-listings'] })
        toast.success('ကြော်ငြာတင်ပြီး စိစစ်ရန် ပေးပို့ပြီးပါပြီ!')
        navigate('/dashboard')
      }
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
      setUploadProgress(null)
    }
  })

  if (citiesLoading || (isEdit && listingLoading)) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  const previewMmk = Number(priceLakhs) > 0 ? lakhsToMmk(Number(priceLakhs)) : 0
  const allValues = form.getValues()
  const selectedTownship = selectedCity?.townships.find(
    (t) => String(t.id) === String(allValues.townshipId),
  )

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {isEdit ? 'ကြော်ငြာ ပြင်ဆင်ရန်' : 'အိမ်ခြံမြေ ကြော်ငြာတင်ရန်'}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isEdit
            ? 'တင်ထားဆဲ ကြော်ငြာကို ပြင်ဆင်ပါက အက်ဒမင်မှ ပြန်လည်စိစစ်မည် ဖြစ်ပါသည်။'
            : 'အောက်ပါ အချက်အလက်များကို ဖြည့်သွင်းပါ။ ကြော်ငြာအသစ်များကို စိစစ်ပြီးမှ လွှင့်တင်ပေးပါမည်။'}
        </p>
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-5 gap-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => idx < step && setStep(idx)}
            className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
              idx === step
                ? 'border-primary bg-primary/10 text-primary'
                : idx < step
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 cursor-pointer'
                  : 'text-muted-foreground'
            }`}
          >
            <span className="flex size-5 items-center justify-center rounded-full border text-[11px]">
              {idx < step ? <Check className="size-3" /> : idx + 1}
            </span>
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{STEPS[step]}</CardTitle>
          <CardDescription>
            အဆင့် {step + 1} / {STEPS.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={onSubmit} className="space-y-5">
              {/* STEP 0: Basics */}
              {step === 0 && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="purpose"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>အမျိုးအစား</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={(v) => handlePurposeChange(v as Purpose)}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="SALE">အရောင်း</SelectItem>
                              <SelectItem value="RENT">အငှား</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="propertyType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>အိမ်ခြံမြေ ပုံစံ</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={(v) => handlePropertyTypeChange(v as PropertyType)}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {PROPERTY_TYPES.map((type) => (
                                <SelectItem key={type} value={type}>
                                  {PROPERTY_TYPE_LABELS[type]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ခေါင်းစဉ်</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="ဥပမာ - Junction City အနီး အိပ်ခန်း ၂ ခန်းပါ ကွန်ဒို"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>စာလုံး ၁၀–၁၂၀ လုံး</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>အသေးစိတ် ဖော်ပြချက်</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={5}
                            placeholder="အခန်းဖွဲ့စည်းပုံ၊ အနီးနားရှိ ထင်ရှားသောနေရာများ၊ ဝန်ဆောင်မှုများနှင့် စည်းကမ်းချက်များကို ဖော်ပြပါ..."
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>စာလုံး ၃၀–၅၀၀၀ လုံး</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
                    <FormField
                      control={form.control}
                      name="priceLakhs"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            စျေးနှုန်း - သိန်း{purpose === 'RENT' ? ' (တစ်လ)' : ''}
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              step="any"
                              placeholder={purpose === 'SALE' ? 'ဥပမာ - 4500' : 'ဥပမာ - 12'}
                              value={field.value === null || field.value === undefined ? '' : String(field.value)}
                              onChange={(e) => field.onChange(e.target.value)}
                            />
                          </FormControl>
                          {previewMmk > 0 && (
                            <FormDescription>= {formatMmk(previewMmk)}</FormDescription>
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="priceNegotiable"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-2 space-y-0 pb-2">
                          <FormControl>
                            <Checkbox
                              checked={!!field.value}
                              onCheckedChange={(checked) => field.onChange(!!checked)}
                            />
                          </FormControl>
                          <FormLabel className="cursor-pointer font-normal">
                            စျေးညှိနှိုင်းနိုင်သည်
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                  </div>
                </>
              )}

              {/* STEP 1: Details */}
              {step === 1 && (
                <>
                  {!isLand && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="bedrooms"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>အိပ်ခန်း</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                max="20"
                                value={field.value ?? ''}
                                onChange={(e) => field.onChange(e.target.value)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="bathrooms"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ရေချိုးခန်း</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                max="20"
                                value={field.value ?? ''}
                                onChange={(e) => field.onChange(e.target.value)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  <FormField
                    control={form.control}
                    name="areaSqft"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>အကျယ်အဝန်း (စတုရန်းပေ၊ ထည့်လိုကထည့်ပါ)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            placeholder="ဥပမာ - 1200"
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {isPlotType && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="landWidthFt"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>မြေမျက်နှာစာအကျယ် (ပေ၊ ထည့်လိုကထည့်ပါ)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                placeholder="ဥပမာ - 40"
                                value={field.value ?? ''}
                                onChange={(e) => field.onChange(e.target.value)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="landLengthFt"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>မြေအလျား (ပေ၊ ထည့်လိုကထည့်ပါ)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                placeholder="ဥပမာ - 60"
                                value={field.value ?? ''}
                                onChange={(e) => field.onChange(e.target.value)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {isMultiFloor && (
                    <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
                      <FormField
                        control={form.control}
                        name="floor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>အလွှာ (0 = မြေညီထပ်)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                value={field.value ?? ''}
                                onChange={(e) => field.onChange(e.target.value)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="hasLift"
                        render={({ field }) => (
                          <FormItem className="flex items-center gap-2 space-y-0 pb-2">
                            <FormControl>
                              <Checkbox
                                checked={!!field.value}
                                onCheckedChange={(checked) => field.onChange(!!checked)}
                              />
                            </FormControl>
                            <FormLabel className="cursor-pointer font-normal">
                              ဓာတ်လှေကား ပါရှိသည်
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {purpose === 'SALE' && (
                    <FormField
                      control={form.control}
                      name="ownershipDoc"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ပိုင်ဆိုင်မှု စာရွက်စာတမ်း (ထည့်လိုကထည့်ပါ)</FormLabel>
                          <Select
                            value={field.value ?? 'none'}
                            onValueChange={(v) => field.onChange(v === 'none' ? null : v)}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="စာရွက်စာတမ်း အမျိုးအစား ရွေးပါ" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">သတ်မှတ်မထားပါ</SelectItem>
                              {OWNERSHIP_DOCS.map((doc) => (
                                <SelectItem key={doc} value={doc}>
                                  {OWNERSHIP_DOC_LABELS[doc]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {purpose === 'RENT' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="furnishing"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ပရိဘောဂ အခြေအနေ (ထည့်လိုကထည့်ပါ)</FormLabel>
                            <Select
                              value={field.value ?? 'none'}
                              onValueChange={(v) => field.onChange(v === 'none' ? null : v)}
                            >
                              <FormControl>
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="ပရိဘောဂ အခြေအနေ ရွေးပါ" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="none">သတ်မှတ်မထားပါ</SelectItem>
                                {FURNISHINGS.map((f) => (
                                  <SelectItem key={f} value={f}>
                                    {FURNISHING_LABELS[f]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="advanceMonths"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ကြိုတင်ငွေ လအရေအတွက် (၁–၂၄ လ၊ ထည့်လိုကထည့်ပါ)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                max="24"
                                placeholder="ဥပမာ - 6"
                                value={field.value ?? ''}
                                onChange={(e) => field.onChange(e.target.value)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                </>
              )}

              {/* STEP 2: Location */}
              {step === 2 && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="cityId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>မြို့</FormLabel>
                          <Select
                            value={String(field.value || '')}
                            onValueChange={(v) => {
                              field.onChange(v)
                              form.setValue('townshipId', '')
                            }}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="မြို့ ရွေးချယ်ပါ" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {cities.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                  {getCityLabel(c)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="townshipId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>မြို့နယ်</FormLabel>
                          <Select
                            value={String(field.value || '')}
                            onValueChange={field.onChange}
                            disabled={!selectedCity}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue
                                  placeholder={selectedCity ? 'မြို့နယ် ရွေးချယ်ပါ' : 'မြို့ကို အရင်ရွေးပါ'}
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {(selectedCity?.townships ?? []).map((t) => (
                                <SelectItem key={t.id} value={String(t.id)}>
                                  {getTownshipLabel(t)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>လမ်း / ရပ်ကွက်</FormLabel>
                        <FormControl>
                          <Input placeholder="ဥပမာ - ကမ္ဘာအေးဘုရားလမ်း၊ ၅ ရပ်ကွက်" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              {/* STEP 3: Photos */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center">
                    <ImagePlus className="mb-2 size-8 text-muted-foreground" />
                    <p className="text-sm font-medium">ဓာတ်ပုံ {MAX_IMAGES} ပုံအထိ တင်နိုင်ပါသည်</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      JPG, PNG, သို့မဟုတ် WebP · တစ်ပုံလျှင် အများဆုံး 5 MB · ပထမပုံသည် Cover ပုံ ဖြစ်ပါမည်
                    </p>
                    <label className="mt-4 cursor-pointer">
                      <Input
                        type="file"
                        accept={ACCEPTED_IMAGE_TYPES.join(',')}
                        multiple
                        className="hidden"
                        onChange={(e) => handleFileSelect(e.target.files)}
                      />
                      <span className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                        ဓာတ်ပုံ ရွေးချယ်မည်
                      </span>
                    </label>
                    {uploadProgress !== null && (
                      <p className="mt-3 text-xs font-medium text-primary">
                        တင်နေသည်... {uploadProgress}%
                      </p>
                    )}
                  </div>

                  {/* Existing images (Edit) or Pending images (Create) */}
                  {isEdit ? (
                    existingImages.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {existingImages.map((img, idx) => (
                          <div key={img.id} className="relative overflow-hidden rounded-lg border">
                            <img
                              src={assetUrl(img.thumbUrl ?? img.url)}
                              alt={`Photo ${idx + 1}`}
                              className="aspect-[4/3] w-full object-cover"
                            />
                            {idx === 0 && (
                              <span className="absolute top-1.5 left-1.5 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                                Cover
                              </span>
                            )}
                            <div className="flex items-center justify-between bg-background/90 p-1.5">
                              <div className="flex gap-1">
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  className="size-7"
                                  disabled={idx === 0}
                                  onClick={() => moveExistingPhoto(idx, -1)}
                                  aria-label="Move photo left"
                                >
                                  <ChevronLeft className="size-4" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  className="size-7"
                                  disabled={idx === existingImages.length - 1}
                                  onClick={() => moveExistingPhoto(idx, 1)}
                                  aria-label="Move photo right"
                                >
                                  <ChevronRight className="size-4" />
                                </Button>
                              </div>
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="size-7 text-destructive"
                                onClick={() => deleteExistingPhoto(img.id)}
                                aria-label="Delete photo"
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    pendingPhotos.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {pendingPhotos.map((p, idx) => (
                          <div key={p.previewUrl} className="relative overflow-hidden rounded-lg border">
                            <img
                              src={p.previewUrl}
                              alt={`Selected ${idx + 1}`}
                              className="aspect-[4/3] w-full object-cover"
                            />
                            {idx === 0 && (
                              <span className="absolute top-1.5 left-1.5 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                                Cover
                              </span>
                            )}
                            <div className="flex items-center justify-between bg-background/90 p-1.5">
                              <div className="flex gap-1">
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  className="size-7"
                                  disabled={idx === 0}
                                  onClick={() => movePendingPhoto(idx, -1)}
                                  aria-label="Move photo left"
                                >
                                  <ChevronLeft className="size-4" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  className="size-7"
                                  disabled={idx === pendingPhotos.length - 1}
                                  onClick={() => movePendingPhoto(idx, 1)}
                                  aria-label="Move photo right"
                                >
                                  <ChevronRight className="size-4" />
                                </Button>
                              </div>
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="size-7 text-destructive"
                                onClick={() => removePendingPhoto(idx)}
                                aria-label="Remove photo"
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              )}

              {/* STEP 4: Review */}
              {step === 4 && (
                <div className="space-y-4 text-sm">
                  <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-base">{allValues.title}</span>
                      <span className="font-bold text-primary">
                        {previewMmk > 0 ? formatLakhs(previewMmk, purpose) : '—'}
                      </span>
                    </div>
                    <p className="text-muted-foreground">
                      {PURPOSE_LABELS[purpose]} · {PROPERTY_TYPE_LABELS[propertyType]}
                      {allValues.priceNegotiable ? ' · စျေးညှိနှိုင်းနိုင်သည်' : ''}
                    </p>
                    <p className="text-muted-foreground">
                      {selectedTownship ? getTownshipLabel(selectedTownship) : '—'}၊{' '}
                      {selectedCity ? getCityLabel(selectedCity) : '—'} — {allValues.address}
                    </p>
                    <p className="whitespace-pre-line pt-2 text-foreground">{allValues.description}</p>
                    <p className="pt-2 text-xs text-muted-foreground">
                      ပူးတွဲထားသော ဓာတ်ပုံ: {isEdit ? existingImages.length : pendingPhotos.length} ပုံ
                    </p>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between border-t pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => (step === 0 ? navigate('/dashboard') : setStep((s) => s - 1))}
                >
                  <ArrowLeft className="size-4" />
                  {step === 0 ? 'မလုပ်တော့ပါ' : 'နောက်သို့'}
                </Button>

                {step < STEPS.length - 1 ? (
                  <Button type="button" onClick={handleNext}>
                    ရှေ့သို့
                    <ArrowRight className="size-4" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting
                      ? uploadProgress !== null
                        ? `ဓာတ်ပုံများ တင်နေသည် (${uploadProgress}%)...`
                        : 'တင်သွင်းနေသည်...'
                      : isEdit
                        ? 'ပြောင်းလဲမှုများ သိမ်းမည်'
                        : 'ကြော်ငြာ တင်မည်'}
                  </Button>
                )}
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
