import { Link, useParams } from 'react-router'
import { Building2, UserCircle } from 'lucide-react'
import { useListings, usePublicUser } from '@/api/queries'
import { VerifiedBadge } from '@/components/Badges'
import { EmptyState } from '@/components/EmptyState'
import { ListingCard } from '@/components/ListingCard'
import { ListingCardSkeleton } from '@/components/ListingCardSkeleton'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useLanguage } from '@/context/language'

export function PublicUserPage() {
  const { language, t } = useLanguage()
  const { id } = useParams<{ id: string }>()
  const userQuery = usePublicUser(id)
  const listingsQuery = useListings({ limit: 50 }, !!id)

  if (userQuery.isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-32 w-full" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (userQuery.isError || !userQuery.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          title={t('user.notFoundTitle')}
          description={
            {
              my: 'ဤကြော်ငြာတင်သူ၏ ပရိုဖိုင် မရှိပါ။',
              en: 'This user profile does not exist.',
              ja: 'このユーザープロフィールは存在しません。',
            }[language]
          }
          action={
            <Button asChild>
              <Link to="/buy">{t('detail.backToListings')}</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const profile = userQuery.data
  const userListings = (listingsQuery.data?.data ?? []).filter((l) => l.owner.id === profile.id)

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UserCircle className="size-8" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold">{profile.name}</h1>
                {profile.isVerifiedAgent && <VerifiedBadge />}
              </div>
              {profile.agencyName && (
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Building2 className="size-4" />
                  {profile.agencyName}
                </p>
              )}
            </div>
          </div>

          <div className="text-sm text-muted-foreground">
            {t('user.activeListingsCount', { count: profile.activeListingCount })}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">{t('user.listingsHeading')}</h2>
        {listingsQuery.isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : userListings.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {userListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={t('user.noListings')}
            description={
              {
                my: 'ဤကြော်ငြာတင်သူတွင် လက်ရှိ တင်ထားဆဲ ကြော်ငြာ မရှိသေးပါ။',
                en: 'This user currently has no active listings.',
                ja: 'このユーザーには現在公開中の物件がありません。',
              }[language]
            }
          />
        )}
      </div>
    </div>
  )
}
