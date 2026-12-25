import { useState } from 'react'
import { Link } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Check, Flag, ShieldCheck, Users, X } from 'lucide-react'
import { adminApi } from '@/api/endpoints'
import {
  useAdminListings,
  useAdminReports,
  useAdminStats,
  useAgentRequests,
} from '@/api/queries'
import { StatusBadge } from '@/components/Badges'
import { EmptyState } from '@/components/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useLanguage } from '@/context/language'
import { assetUrl, getErrorMessage } from '@/lib/api-client'
import {
  PROPERTY_TYPE_I18N,
  PURPOSE_I18N,
  REPORT_REASON_I18N,
  getCityLabel,
  getTownshipLabel,
} from '@/lib/constants'
import { formatDate, formatLakhs } from '@/lib/format'
import type { ListingCard } from '@/types/api'

export function AdminPage() {
  const { language, t } = useLanguage()
  const queryClient = useQueryClient()
  const statsQuery = useAdminStats()
  const pendingListingsQuery = useAdminListings('PENDING')
  const agentRequestsQuery = useAgentRequests()
  const reportsQuery = useAdminReports(false)

  const [rejectTarget, setRejectTarget] = useState<ListingCard | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin'] })
  }

  const approveListing = useMutation({
    mutationFn: (id: string) => adminApi.approveListing(id),
    onSuccess: () => {
      toast.success(
        {
          my: 'ကြော်ငြာကို အတည်ပြုပြီး လွှင့်တင်လိုက်ပါပြီ။',
          en: 'Listing approved and published.',
          ja: '物件を承認し公開しました。',
        }[language],
      )
      invalidateAll()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const rejectListing = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminApi.rejectListing(id, reason),
    onSuccess: () => {
      toast.success(
        {
          my: 'ကြော်ငြာကို ငြင်းပယ်လိုက်ပါပြီ။',
          en: 'Listing rejected.',
          ja: '物件を却下しました。',
        }[language],
      )
      setRejectTarget(null)
      setRejectReason('')
      invalidateAll()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const approveAgent = useMutation({
    mutationFn: (userId: string) => adminApi.approveAgent(userId),
    onSuccess: () => {
      toast.success(
        {
          my: 'အကျိုးဆောင် အတည်ပြုချက်ကို ခွင့်ပြုလိုက်ပါပြီ။',
          en: 'Agent verification approved.',
          ja: 'エージェント認証を承認しました。',
        }[language],
      )
      invalidateAll()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const rejectAgent = useMutation({
    mutationFn: (userId: string) => adminApi.rejectAgent(userId),
    onSuccess: () => {
      toast.success(
        {
          my: 'အကျိုးဆောင် အတည်ပြုချက်ကို ငြင်းပယ်လိုက်ပါပြီ။',
          en: 'Agent verification rejected.',
          ja: 'エージェント認証を却下しました。',
        }[language],
      )
      invalidateAll()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const resolveReport = useMutation({
    mutationFn: (id: string) => adminApi.resolveReport(id),
    onSuccess: () => {
      toast.success(
        {
          my: 'တိုင်ကြားချက်ကို ဖြေရှင်းပြီးအဖြစ် မှတ်သားပြီးပါပြီ။',
          en: 'Report marked as resolved.',
          ja: '通報を解決済みにしました。',
        }[language],
      )
      invalidateAll()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const stats = statsQuery.data
  const pendingListings = pendingListingsQuery.data?.data ?? []
  const agentRequests = agentRequestsQuery.data?.data ?? []
  const reports = reportsQuery.data?.data ?? []

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t('admin.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('admin.subtitle')}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Users className="size-4" /> {t('admin.totalUsers')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statsQuery.isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-bold">{stats?.users?.total ?? 0}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {t('admin.pendingModeration')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statsQuery.isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-bold text-amber-600">{stats?.listings?.pending ?? 0}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {t('admin.activeListings')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statsQuery.isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-bold text-emerald-600">{stats?.listings?.active ?? 0}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Flag className="size-4" /> {t('admin.pendingReports')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statsQuery.isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-bold text-destructive">{stats?.reports?.pending ?? 0}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Queues */}
      <Tabs defaultValue="moderation" className="space-y-4">
        <TabsList>
          <TabsTrigger value="moderation">
            {t('admin.tabModeration')} ({pendingListings.length})
          </TabsTrigger>
          <TabsTrigger value="agents">
            {t('admin.tabAgents')} ({agentRequests.length})
          </TabsTrigger>
          <TabsTrigger value="reports">
            {t('admin.tabReports')} ({reports.length})
          </TabsTrigger>
        </TabsList>

        {/* Moderation Queue */}
        <TabsContent value="moderation" className="space-y-4">
          {pendingListingsQuery.isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : pendingListings.length > 0 ? (
            pendingListings.map((item) => {
              const thumb = assetUrl(item.coverImage?.thumbUrl ?? item.coverImage?.url)
              return (
                <Card key={item.id} className="py-0">
                  <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                    {thumb && (
                      <img
                        src={thumb}
                        alt={item.title}
                        className="aspect-[16/10] w-full rounded-md object-cover sm:w-36"
                      />
                    )}
                    <div className="flex-1 space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={item.status ?? 'PENDING'} />
                        <span className="text-xs text-muted-foreground">
                          {PURPOSE_I18N[language][item.purpose]} · {PROPERTY_TYPE_I18N[language][item.propertyType]}
                        </span>
                      </div>
                      <Link
                        to={`/listings/${item.id}`}
                        className="block truncate font-semibold hover:text-primary hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="text-sm font-bold text-primary">
                        {formatLakhs(item.priceMmk, item.purpose, language)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {getTownshipLabel(item.township, language)}
                        {language === 'my' ? '၊ ' : ', '}
                        {getCityLabel(item.township.city, language)} ·{' '}
                        {{ my: 'တင်သူ - ', en: 'By ', ja: '投稿者: ' }[language]}
                        {item.owner.name}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        disabled={approveListing.isPending}
                        onClick={() => approveListing.mutate(item.id)}
                      >
                        <Check className="size-4" />
                        {t('admin.approve')}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setRejectTarget(item)}
                      >
                        <X className="size-4" />
                        {t('admin.reject')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          ) : (
            <EmptyState
              title={t('admin.noPendingListings')}
              description={
                {
                  my: 'စိစစ်ရန် စောင့်ဆိုင်းနေသော ကြော်ငြာ မရှိတော့ပါ။',
                  en: 'There are no listings waiting for moderation.',
                  ja: '審査待ちの物件はありません。',
                }[language]
              }
            />
          )}
        </TabsContent>

        {/* Agent Verification Requests */}
        <TabsContent value="agents" className="space-y-4">
          {agentRequestsQuery.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : agentRequests.length > 0 ? (
            agentRequests.map((req) => (
              <Card key={req.id} className="py-0">
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="size-4 text-primary" />
                      <span className="font-semibold">{req.name}</span>
                    </div>
                    <p className="text-sm">
                      {{ my: 'လုပ်ငန်းအမည်: ', en: 'Agency: ', ja: '会社名: ' }[language]}
                      <span className="font-medium">{req.agencyName ?? '—'}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {req.email} · {req.phone} ·{' '}
                      {{ my: 'တောင်းခံသည့်ရက် ', en: 'Requested ', ja: '申請日: ' }[language]}
                      {formatDate(req.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={approveAgent.isPending}
                      onClick={() => approveAgent.mutate(req.id)}
                    >
                      <Check className="size-4" />
                      {t('admin.approve')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={rejectAgent.isPending}
                      onClick={() => rejectAgent.mutate(req.id)}
                    >
                      <X className="size-4" />
                      {t('admin.reject')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <EmptyState
              title={t('admin.noAgentRequests')}
              description={
                {
                  my: 'အကျိုးဆောင် အတည်ပြုချက် တောင်းခံလွှာအားလုံးကို စိစစ်ပြီးပါပြီ။',
                  en: 'All agent verification requests have been reviewed.',
                  ja: 'すべてのエージェント認証申請は確認済みです。',
                }[language]
              }
            />
          )}
        </TabsContent>

        {/* Reports Queue */}
        <TabsContent value="reports" className="space-y-4">
          {reportsQuery.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : reports.length > 0 ? (
            reports.map((rep) => (
              <Card key={rep.id} className="py-0">
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Flag className="size-4 text-destructive" />
                      <span className="font-semibold">{REPORT_REASON_I18N[language][rep.reason]}</span>
                    </div>
                    {rep.listing && (
                      <Link
                        to={`/listings/${rep.listing.id}`}
                        className="block text-sm text-primary hover:underline"
                      >
                        {{ my: 'ကြော်ငြာ: ', en: 'Listing: ', ja: '物件: ' }[language]}
                        {rep.listing.title}
                      </Link>
                    )}
                    {rep.note && <p className="text-sm text-muted-foreground">{rep.note}</p>}
                    <p className="text-xs text-muted-foreground">
                      {{ my: 'တိုင်ကြားသည့်ရက် ', en: 'Reported ', ja: '通報日: ' }[language]}
                      {formatDate(rep.createdAt)}
                      {rep.reporter
                        ? ` · ${rep.reporter.name}`
                        : { my: ' (ဧည့်သည်)', en: ' (Guest)', ja: '（ゲスト）' }[language]}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={resolveReport.isPending}
                    onClick={() => resolveReport.mutate(rep.id)}
                  >
                    <Check className="size-4" />
                    {t('admin.resolve')}
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <EmptyState
              title={t('admin.noReports')}
              description={
                {
                  my: 'တိုင်ကြားချက်အားလုံးကို ဖြေရှင်းပြီးပါပြီ။',
                  en: 'All reports have been resolved.',
                  ja: 'すべての通報は解決済みです。',
                }[language]
              }
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Reject Listing Dialog */}
      <Dialog
        open={!!rejectTarget}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null)
            setRejectReason('')
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin.rejectTitle')}</DialogTitle>
            <DialogDescription>
              {
                {
                  my: `“${rejectTarget?.title ?? ''}” ကို ငြင်းပယ်ရသည့် အကြောင်းရင်းကို ရေးသားပါ။ ကြော်ငြာပိုင်ရှင်က ဤမှတ်ချက်ကို မြင်တွေ့ရမည်ဖြစ်ပါသည်။`,
                  en: `Provide a reason for rejecting “${rejectTarget?.title ?? ''}”. The lister will see this note.`,
                  ja: `「${rejectTarget?.title ?? ''}」を却下する理由を入力してください。掲載者にこのメモが表示されます。`,
                }[language]
              }
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={3}
            placeholder={t('admin.rejectPlaceholder')}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="destructive"
              disabled={!rejectReason.trim() || rejectListing.isPending}
              onClick={() =>
                rejectTarget &&
                rejectListing.mutate({ id: rejectTarget.id, reason: rejectReason.trim() })
              }
            >
              {rejectListing.isPending
                ? { my: 'ငြင်းပယ်နေသည်...', en: 'Rejecting...', ja: '却下中...' }[language]
                : t('admin.reject')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
