import { BadgeCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { STATUS_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { ListingStatus } from '@/types/api'

const STATUS_STYLES: Record<ListingStatus, string> = {
  ACTIVE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  REJECTED: 'bg-red-100 text-red-800 border-red-200',
  SOLD: 'bg-slate-200 text-slate-800 border-slate-300',
  RENTED: 'bg-slate-200 text-slate-800 border-slate-300',
  EXPIRED: 'bg-orange-100 text-orange-800 border-orange-200',
}

export function StatusBadge({
  status,
  className,
}: {
  status: ListingStatus
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn('font-medium', STATUS_STYLES[status], className)}
    >
      {STATUS_LABELS[status]}
    </Badge>
  )
}

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        'gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium',
        className,
      )}
    >
      <BadgeCheck className="size-3.5 text-emerald-600" />
      <span>Verified Agent</span>
    </Badge>
  )
}
