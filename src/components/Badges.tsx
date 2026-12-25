import { BadgeCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/context/language'
import { STATUS_I18N } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { ListingStatus } from '@/types/api'

const STATUS_STYLES: Record<ListingStatus, string> = {
  ACTIVE:
    'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  PENDING:
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  REJECTED:
    'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
  SOLD: 'bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  RENTED:
    'bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  EXPIRED:
    'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
}

export function StatusBadge({
  status,
  className,
}: {
  status: ListingStatus
  className?: string
}) {
  const { language } = useLanguage()
  return (
    <Badge
      variant="outline"
      className={cn('font-medium', STATUS_STYLES[status], className)}
    >
      {STATUS_I18N[language][status]}
    </Badge>
  )
}

export function VerifiedBadge({ className }: { className?: string }) {
  const { t } = useLanguage()
  return (
    <Badge
      variant="secondary"
      className={cn(
        'gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 font-medium',
        className,
      )}
    >
      <BadgeCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
      <span>{t('common.verifiedAgent')}</span>
    </Badge>
  )
}
