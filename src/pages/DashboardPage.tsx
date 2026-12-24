import { useState } from 'react'
import { Link } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Edit,
  PlusCircle,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { listingsApi } from '@/api/endpoints'
import { useMyListings } from '@/api/queries'
import { StatusBadge } from '@/components/Badges'
import { EmptyState } from '@/components/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { assetUrl, getErrorMessage } from '@/lib/api-client'
import {
  PROPERTY_TYPE_LABELS,
  PURPOSE_LABELS,
  getCityLabel,
  getTownshipLabel,
} from '@/lib/constants'
import { formatDate, formatLakhs } from '@/lib/format'
import type { ListingCard, ListingStatus } from '@/types/api'

type StatusTab = 'ALL' | ListingStatus

const STATUS_TABS: Array<{ value: StatusTab; label: string }> = [
  { value: 'ALL', label: 'အားလုံး' },
  { value: 'ACTIVE', label: 'တင်ထားဆဲ' },
  { value: 'PENDING', label: 'စိစစ်ဆဲ' },
  { value: 'REJECTED', label: 'ငြင်းပယ်ခံရ' },
  { value: 'SOLD', label: 'ရောင်းပြီး' },
  { value: 'RENTED', label: 'ငှားပြီး' },
  { value: 'EXPIRED', label: 'သက်တမ်းကုန်' },
]

export function DashboardPage() {
  const queryClient = useQueryClient()
  const [statusTab, setStatusTab] = useState<StatusTab>('ALL')
  const [deleteTarget, setDeleteTarget] = useState<ListingCard | null>(null)

  const statusFilter = statusTab === 'ALL' ? undefined : statusTab
  const { data, isLoading } = useMyListings(statusFilter)

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['my-listings'] })
  }

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'SOLD' | 'RENTED' }) =>
      listingsApi.setStatus(id, status),
    onSuccess: (_, vars) => {
      toast.success(vars.status === 'SOLD' ? 'ရောင်းပြီးအဖြစ် မှတ်သားပြီးပါပြီ။' : 'ငှားပြီးအဖြစ် မှတ်သားပြီးပါပြီ။')
      invalidate()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const renewMutation = useMutation({
    mutationFn: (id: string) => listingsApi.renew(id),
    onSuccess: () => {
      toast.success('ကြော်ငြာသက်တမ်းတိုးပြီး စိစစ်ရန် ပေးပို့ပြီးပါပြီ။')
      invalidate()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => listingsApi.remove(id),
    onSuccess: () => {
      toast.success('ကြော်ငြာကို ဖျက်ပြီးပါပြီ။')
      setDeleteTarget(null)
      invalidate()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const listings = data?.data ?? []

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">ကျွန်ုပ်၏ ကြော်ငြာများ</h1>
          <p className="text-sm text-muted-foreground">
            တင်ထားသော ကြော်ငြာများကို စီမံခန့်ခွဲခြင်း၊ အတည်ပြုမှုအခြေအနေ စစ်ဆေးခြင်းနှင့် သက်တမ်းတိုးခြင်းများ ပြုလုပ်နိုင်ပါသည်။
          </p>
        </div>
        <Button asChild>
          <Link to="/dashboard/listings/new">
            <PlusCircle className="size-4" />
            ကြော်ငြာတင်မည်
          </Link>
        </Button>
      </div>

      <Tabs value={statusTab} onValueChange={(v) => setStatusTab(v as StatusTab)}>
        <TabsList className="flex-wrap h-auto">
          {STATUS_TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : listings.length > 0 ? (
        <div className="space-y-4">
          {listings.map((item) => {
            const thumb = assetUrl(item.coverImage?.thumbUrl ?? item.coverImage?.url)
            const status = item.status ?? 'PENDING'

            return (
              <Card key={item.id} className="overflow-hidden py-0">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <Link
                      to={`/listings/${item.id}`}
                      className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-44"
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <Building2 className="size-8 opacity-40" />
                        </div>
                      )}
                    </Link>

                    <div className="flex-1 space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={status} />
                        <span className="text-xs text-muted-foreground">
                          {PURPOSE_LABELS[item.purpose]} · {PROPERTY_TYPE_LABELS[item.propertyType]}
                        </span>
                      </div>

                      <Link
                        to={`/listings/${item.id}`}
                        className="block truncate text-base font-semibold hover:text-primary"
                      >
                        {item.title}
                      </Link>

                      <p className="text-sm font-bold text-primary">
                        {formatLakhs(item.priceMmk, item.purpose)}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {getTownshipLabel(item.township)}၊ {getCityLabel(item.township.city)}
                        {item.expiresAt && ` · သက်တမ်းကုန်ရက် ${formatDate(item.expiresAt)}`}
                      </p>

                      {status === 'REJECTED' && item.rejectionReason && (
                        <div className="mt-2 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
                          <AlertCircle className="mt-0.5 size-4 shrink-0" />
                          <div>
                            <span className="font-semibold">ငြင်းပယ်ရသည့် အကြောင်းရင်း: </span>
                            {item.rejectionReason}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                      <Button asChild size="sm" variant="outline">
                        <Link to={`/dashboard/listings/${item.id}/edit`}>
                          <Edit className="size-3.5" />
                          ပြင်ဆင်မည်
                        </Link>
                      </Button>

                      {status === 'ACTIVE' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={statusMutation.isPending}
                          onClick={() =>
                            statusMutation.mutate({
                              id: item.id,
                              status: item.purpose === 'SALE' ? 'SOLD' : 'RENTED',
                            })
                          }
                        >
                          <CheckCircle2 className="size-3.5" />
                          {item.purpose === 'SALE' ? 'ရောင်းပြီး' : 'ငှားပြီး'}
                        </Button>
                      )}

                      {status === 'EXPIRED' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={renewMutation.isPending}
                          onClick={() => renewMutation.mutate(item.id)}
                        >
                          <RefreshCw className="size-3.5" />
                          သက်တမ်းတိုးမည်
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="size-3.5" />
                        ဖျက်မည်
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <EmptyState
          title="ကြော်ငြာ မရှိသေးပါ"
          description={
            statusTab === 'ALL'
              ? 'သင်သည် အိမ်ခြံမြေ ကြော်ငြာ မတင်ရသေးပါ။'
              : 'ဤအခြေအနေတွင် ကြော်ငြာ မရှိပါ။'
          }
          action={
            <Button asChild>
              <Link to="/dashboard/listings/new">ပထမဆုံး ကြော်ငြာတင်မည်</Link>
            </Button>
          }
        />
      )}

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ကြော်ငြာကို ဖျက်မည်လား?</DialogTitle>
            <DialogDescription>
              &ldquo;{deleteTarget?.title}&rdquo; နှင့် ဓာတ်ပုံများအားလုံးကို အပြီးတိုင် ဖျက်ပစ်ပါမည်။
              ပြန်လည်ရယူနိုင်မည် မဟုတ်ပါ။
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              မလုပ်တော့ပါ
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
            >
              {deleteMutation.isPending ? 'ဖျက်နေသည်...' : 'ဖျက်မည်'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
