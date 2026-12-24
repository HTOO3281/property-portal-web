import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Flag,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react'
import { listingsApi } from '@/api/endpoints'
import { useListing } from '@/api/queries'
import { StatusBadge, VerifiedBadge } from '@/components/Badges'
import { EmptyState } from '@/components/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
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
  FURNISHING_LABELS,
  OWNERSHIP_DOC_LABELS,
  PROPERTY_TYPE_LABELS,
  PURPOSE_LABELS,
  REPORT_REASONS,
  REPORT_REASON_LABELS,
  getCityLabel,
  getTownshipLabel,
} from '@/lib/constants'
import {
  formatDate,
  formatLakhs,
  formatMmk,
  maskPhone,
  messengerLink,
  telLink,
  timeAgo,
  viberLink,
} from '@/lib/format'
import { reportSchema, type ReportFormValues } from '@/lib/schemas'
import type { ReportReason } from '@/types/api'

export function ListingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: listing, isLoading, isError } = useListing(id)

  const [showPhone, setShowPhone] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [reportOpen, setReportOpen] = useState(false)

  const reportForm = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: { reason: 'WRONG_INFO', note: '' },
  })

  const onReportSubmit = async (values: ReportFormValues) => {
    if (!id) return
    try {
      await listingsApi.report(id, {
        reason: values.reason,
        note: values.note?.trim() || undefined,
      })
      toast.success('တိုင်ကြားချက် ပေးပို့ပြီးပါပြီ။ ကူညီပေးသည့်အတွက် ကျေးဇူးတင်ပါသည်။')
      setReportOpen(false)
      reportForm.reset()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="aspect-[16/9] w-full rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    )
  }

  if (isError || !listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          title="ကြော်ငြာကို ရှာမတွေ့ပါ"
          description="ဤကြော်ငြာကို ဖျက်လိုက်ပြီ သို့မဟုတ် အများပြည်သူကြည့်ရှုခွင့် မရှိသေးပါ။"
          action={
            <Button asChild>
              <Link to="/buy">အိမ်ခြံမြေများ ကြည့်ရန်</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const images = listing.images ?? []
  const callHref = telLink(listing.owner.phone)
  const viberHref = viberLink(listing.owner.viberPhone)
  const messengerHref = messengerLink(listing.owner.messengerUsername)

  const facts: Array<{ label: string; value: string }> = [
    { label: 'အမျိုးအစား', value: PURPOSE_LABELS[listing.purpose] },
    { label: 'အိမ်ခြံမြေ ပုံစံ', value: PROPERTY_TYPE_LABELS[listing.propertyType] },
  ]
  if (listing.bedrooms !== null) facts.push({ label: 'အိပ်ခန်း', value: String(listing.bedrooms) })
  if (listing.bathrooms !== null) facts.push({ label: 'ရေချိုးခန်း', value: String(listing.bathrooms) })
  if (listing.areaSqft !== null) {
    facts.push({ label: 'အကျယ်အဝန်း', value: `${listing.areaSqft.toLocaleString()} စတုရန်းပေ` })
  }
  if (listing.landWidthFt !== null && listing.landLengthFt !== null) {
    facts.push({ label: 'မြေကွက်အရွယ်အစား', value: `${listing.landWidthFt} × ${listing.landLengthFt} ပေ` })
  }
  if (listing.floor !== null) {
    facts.push({ label: 'အလွှာ', value: listing.floor === 0 ? 'မြေညီထပ်' : `${listing.floor} လွှာ` })
  }
  if (listing.hasLift !== null) {
    facts.push({ label: 'ဓာတ်လှေကား', value: listing.hasLift ? 'ပါရှိသည်' : 'မပါရှိပါ' })
  }
  if (listing.ownershipDoc) {
    facts.push({ label: 'ပိုင်ဆိုင်မှု', value: OWNERSHIP_DOC_LABELS[listing.ownershipDoc] })
  }
  if (listing.furnishing) {
    facts.push({ label: 'ပရိဘောဂ', value: FURNISHING_LABELS[listing.furnishing] })
  }
  if (listing.advanceMonths !== null) {
    facts.push({ label: 'ကြိုတင်ငွေ', value: `${listing.advanceMonths} လ` })
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {listing.status !== 'ACTIVE' && (
        <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <span>
            ဤကြော်ငြာသည် လက်ရှိတွင် <strong>{listing.status}</strong> အခြေအနေဖြစ်ပြီး အများပြည်သူ မြင်တွေ့နိုင်မည် မဟုတ်ပါ။
          </span>
          <StatusBadge status={listing.status} />
        </div>
      )}

      {/* Gallery Carousel */}
      <div className="overflow-hidden rounded-xl border bg-muted">
        {images.length > 0 ? (
          <Carousel className="w-full">
            <CarouselContent>
              {images.map((img, idx) => (
                <CarouselItem key={img.id}>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="block aspect-[16/9] max-h-[480px] w-full cursor-zoom-in overflow-hidden bg-black/5"
                  >
                    <img
                      src={assetUrl(img.url)}
                      alt={`${listing.title} - photo ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                </CarouselItem>
              ))}
            </CarouselContent>
            {images.length > 1 && (
              <>
                <CarouselPrevious className="left-3" />
                <CarouselNext className="right-3" />
              </>
            )}
          </Carousel>
        ) : (
          <div className="flex aspect-[16/9] max-h-[360px] w-full flex-col items-center justify-center text-muted-foreground">
            <Building2 className="size-12 opacity-40" />
            <span className="mt-2 text-sm">ဓာတ်ပုံ တင်ထားခြင်း မရှိပါ</span>
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="size-16 shrink-0 overflow-hidden rounded-md border hover:ring-2 hover:ring-primary"
            >
              <img
                src={assetUrl(img.thumbUrl ?? img.url)}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Content + Contact Sidebar */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{PURPOSE_LABELS[listing.purpose]}</Badge>
              <Badge variant="secondary">{PROPERTY_TYPE_LABELS[listing.propertyType]}</Badge>
              {listing.priceNegotiable && <Badge variant="outline">စျေးညှိနှိုင်းနိုင်သည်</Badge>}
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{listing.title}</h1>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-bold text-primary sm:text-3xl">
                {formatLakhs(listing.priceMmk, listing.purpose)}
              </span>
              <span className="text-sm text-muted-foreground">
                ({formatMmk(listing.priceMmk)})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="size-4 text-primary" />
                {getTownshipLabel(listing.township)}၊ {getCityLabel(listing.township.city)}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="size-4" />
                ကြည့်ရှုမှု {listing.viewCount.toLocaleString()}
              </span>
              {listing.publishedAt && (
                <span>
                  တင်သည့်ရက် {timeAgo(listing.publishedAt)} ({formatDate(listing.publishedAt)})
                </span>
              )}
            </div>
          </div>

          {/* Key Facts */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">အဓိက အချက်အလက်များ</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {facts.map((fact) => (
                  <div key={fact.label} className="space-y-0.5">
                    <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                    <dd className="text-sm font-medium">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">အသေးစိတ် ဖော်ပြချက်</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                {listing.description}
              </p>
              <div className="border-t pt-3 text-sm">
                <span className="font-medium">လမ်း / ရပ်ကွက်: </span>
                <span className="text-muted-foreground">{listing.address}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contact Card & Report */}
        <aside className="space-y-4 lg:col-span-4">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="text-base">ကြော်ငြာတင်သူထံ ဆက်သွယ်ရန်</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/users/${listing.owner.id}`}
                    className="font-semibold hover:text-primary hover:underline"
                  >
                    {listing.owner.name}
                  </Link>
                  {listing.owner.isVerifiedAgent && <VerifiedBadge />}
                </div>
                {listing.owner.agencyName && (
                  <p className="text-xs text-muted-foreground">{listing.owner.agencyName}</p>
                )}
              </div>

              {listing.owner.phone && (
                <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2.5">
                  <span className="font-mono text-sm font-medium">
                    {showPhone ? listing.owner.phone : maskPhone(listing.owner.phone)}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs"
                    onClick={() => setShowPhone((v) => !v)}
                  >
                    {showPhone ? 'ဖုံးထားမည်' : 'နံပါတ်ကြည့်မည်'}
                  </Button>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                {callHref && (
                  <Button asChild className="w-full">
                    <a href={callHref}>
                      <Phone className="size-4" />
                      ဖုန်းခေါ်ဆိုမည်
                    </a>
                  </Button>
                )}
                {viberHref && (
                  <Button asChild variant="outline" className="w-full">
                    <a href={viberHref}>
                      <MessageCircle className="size-4" />
                      Viber ဖြင့် စကားပြောမည်
                    </a>
                  </Button>
                )}
                {messengerHref && (
                  <Button asChild variant="outline" className="w-full">
                    <a href={messengerHref} target="_blank" rel="noopener noreferrer">
                      <Send className="size-4" />
                      Messenger ဖြင့် စာပို့မည်
                    </a>
                  </Button>
                )}
              </div>

              <div className="border-t pt-3">
                <Dialog open={reportOpen} onOpenChange={setReportOpen}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="w-full text-muted-foreground">
                      <Flag className="size-4" />
                      ဤကြော်ငြာကို တိုင်ကြားမည်
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>ကြော်ငြာ တိုင်ကြားရန်</DialogTitle>
                      <DialogDescription>
                        ဤကြော်ငြာတွင် ပြဿနာတစ်စုံတစ်ရာ ရှိပါက စိစစ်ရေးအဖွဲ့ထံ အကြောင်းကြားနိုင်ပါသည်။
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...reportForm}>
                      <form onSubmit={reportForm.handleSubmit(onReportSubmit)} className="space-y-4">
                        <FormField
                          control={reportForm.control}
                          name="reason"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>အကြောင်းအရင်း</FormLabel>
                              <Select value={field.value} onValueChange={field.onChange}>
                                <FormControl>
                                  <SelectTrigger className="w-full">
                                    <SelectValue placeholder="အကြောင်းအရင်း ရွေးချယ်ပါ" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {REPORT_REASONS.map((r: ReportReason) => (
                                    <SelectItem key={r} value={r}>
                                      {REPORT_REASON_LABELS[r]}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={reportForm.control}
                          name="note"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>ထပ်ဆောင်း မှတ်ချက် (ထည့်လိုကထည့်ပါ)</FormLabel>
                              <FormControl>
                                <Textarea
                                  rows={3}
                                  placeholder="အသေးစိတ် ဖော်ပြပါ..."
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setReportOpen(false)}>
                            မလုပ်တော့ပါ
                          </Button>
                          <Button type="submit" disabled={reportForm.formState.isSubmitting}>
                            {reportForm.formState.isSubmitting ? 'ပေးပို့နေသည်...' : 'တိုင်ကြားချက် ပေးပို့မည်'}
                          </Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Lightbox Modal */}
      <Dialog open={lightboxIndex !== null} onOpenChange={(open) => !open && setLightboxIndex(null)}>
        <DialogContent className="max-w-4xl border-none bg-black/95 p-2 text-white sm:p-4">
          <DialogHeader className="sr-only">
            <DialogTitle>Property Photo</DialogTitle>
          </DialogHeader>
          {lightboxIndex !== null && images[lightboxIndex] && (
            <div className="relative flex items-center justify-center">
              <img
                src={assetUrl(images[lightboxIndex].url)}
                alt={`${listing.title} - photo ${lightboxIndex + 1}`}
                className="max-h-[80vh] w-auto rounded object-contain"
              />
              {images.length > 1 && (
                <>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    className="absolute left-2"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex - 1 + images.length) % images.length)
                    }
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    className="absolute right-2"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % images.length)}
                    aria-label="Next photo"
                  >
                    <ChevronRight className="size-5" />
                  </Button>
                </>
              )}
              <span className="absolute bottom-2 rounded-full bg-black/60 px-3 py-1 text-xs">
                {lightboxIndex + 1} / {images.length}
              </span>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
