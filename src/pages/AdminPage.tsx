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
import { assetUrl, getErrorMessage } from '@/lib/api-client'
import { PROPERTY_TYPE_LABELS, PURPOSE_LABELS, REPORT_REASON_LABELS } from '@/lib/constants'
import { formatDate, formatLakhs } from '@/lib/format'
import type { ListingCard } from '@/types/api'

export function AdminPage() {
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
      toast.success('Listing approved and published.')
      invalidateAll()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const rejectListing = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminApi.rejectListing(id, reason),
    onSuccess: () => {
      toast.success('Listing rejected.')
      setRejectTarget(null)
      setRejectReason('')
      invalidateAll()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const approveAgent = useMutation({
    mutationFn: (userId: string) => adminApi.approveAgent(userId),
    onSuccess: () => {
      toast.success('Agent verification approved.')
      invalidateAll()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const rejectAgent = useMutation({
    mutationFn: (userId: string) => adminApi.rejectAgent(userId),
    onSuccess: () => {
      toast.success('Agent verification rejected.')
      invalidateAll()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const resolveReport = useMutation({
    mutationFn: (id: string) => adminApi.resolveReport(id),
    onSuccess: () => {
      toast.success('Report marked as resolved.')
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
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Moderate pending listings, review agent verification requests, and resolve reports.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Users className="size-4" /> Total Users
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
              Pending Moderation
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
              Active Listings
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
              <Flag className="size-4" /> Pending Reports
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
            Moderation ({pendingListings.length})
          </TabsTrigger>
          <TabsTrigger value="agents">
            Agent Requests ({agentRequests.length})
          </TabsTrigger>
          <TabsTrigger value="reports">
            Reports ({reports.length})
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
                          {PURPOSE_LABELS[item.purpose]} · {PROPERTY_TYPE_LABELS[item.propertyType]}
                        </span>
                      </div>
                      <Link
                        to={`/listings/${item.id}`}
                        className="block truncate font-semibold hover:text-primary hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="text-sm font-bold text-primary">
                        {formatLakhs(item.priceMmk, item.purpose)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.township.name}, {item.township.city.name} · By {item.owner.name}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        disabled={approveListing.isPending}
                        onClick={() => approveListing.mutate(item.id)}
                      >
                        <Check className="size-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setRejectTarget(item)}
                      >
                        <X className="size-4" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          ) : (
            <EmptyState
              title="Moderation queue is clear"
              description="No pending listings waiting for review."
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
                      Agency: <span className="font-medium">{req.agencyName ?? '—'}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {req.email} · {req.phone} · Requested {formatDate(req.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={approveAgent.isPending}
                      onClick={() => approveAgent.mutate(req.id)}
                    >
                      <Check className="size-4" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={rejectAgent.isPending}
                      onClick={() => rejectAgent.mutate(req.id)}
                    >
                      <X className="size-4" />
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <EmptyState
              title="No pending agent requests"
              description="All agent verification requests have been processed."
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
                      <span className="font-semibold">{REPORT_REASON_LABELS[rep.reason]}</span>
                    </div>
                    {rep.listing && (
                      <Link
                        to={`/listings/${rep.listing.id}`}
                        className="block text-sm text-primary hover:underline"
                      >
                        Listing: {rep.listing.title}
                      </Link>
                    )}
                    {rep.note && <p className="text-sm text-muted-foreground">{rep.note}</p>}
                    <p className="text-xs text-muted-foreground">
                      Reported {formatDate(rep.createdAt)}
                      {rep.reporter ? ` by ${rep.reporter.name}` : ' (guest)'}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={resolveReport.isPending}
                    onClick={() => resolveReport.mutate(rep.id)}
                  >
                    <Check className="size-4" />
                    Mark Resolved
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <EmptyState
              title="No unresolved reports"
              description="All listing reports have been resolved."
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
            <DialogTitle>Reject Listing</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting &ldquo;{rejectTarget?.title}&rdquo;. The owner will see
              this message.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={3}
            placeholder="e.g. Blurry photos, incomplete address, or unrealistic price..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={!rejectReason.trim() || rejectListing.isPending}
              onClick={() =>
                rejectTarget &&
                rejectListing.mutate({ id: rejectTarget.id, reason: rejectReason.trim() })
              }
            >
              {rejectListing.isPending ? 'Rejecting...' : 'Reject Listing'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
