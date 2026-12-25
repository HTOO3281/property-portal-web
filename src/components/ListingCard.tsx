import { Link } from 'react-router'
import { Bath, BedDouble, Building2, MapPin, Maximize2 } from 'lucide-react'
import { VerifiedBadge } from '@/components/Badges'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useLanguage } from '@/context/language'
import { assetUrl } from '@/lib/api-client'
import {
  PROPERTY_TYPE_I18N,
  PURPOSE_I18N,
  getCityLabel,
  getTownshipLabel,
} from '@/lib/constants'
import { formatLakhs } from '@/lib/format'
import type { ListingCard as ListingCardType } from '@/types/api'

export function ListingCard({ listing }: { listing: ListingCardType }) {
  const { language, t } = useLanguage()
  const imageSrc = assetUrl(listing.coverImage?.thumbUrl ?? listing.coverImage?.url)

  return (
    <Link to={`/listings/${listing.id}`} className="group block h-full">
      <Card className="h-full overflow-hidden py-0 gap-0 transition-shadow hover:shadow-md">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={listing.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <Building2 className="size-10 opacity-40" />
            </div>
          )}
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            <Badge className="bg-primary text-primary-foreground shadow-xs">
              {PURPOSE_I18N[language][listing.purpose]}
            </Badge>
            <Badge variant="secondary" className="bg-background/90 backdrop-blur-xs">
              {PROPERTY_TYPE_I18N[language][listing.propertyType]}
            </Badge>
          </div>
          {listing.priceNegotiable && (
            <Badge
              variant="secondary"
              className="absolute right-2.5 bottom-2.5 bg-background/90 text-xs backdrop-blur-xs"
            >
              {t('common.negotiable')}
            </Badge>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col justify-between p-4 gap-2.5">
          <div className="space-y-1.5">
            <p className="text-lg font-bold text-primary">
              {formatLakhs(listing.priceMmk, listing.purpose, language)}
            </p>
            <h3 className="line-clamp-2 font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
              {listing.title}
            </h3>
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" />
              <span className="truncate">
                {getTownshipLabel(listing.township, language)}
                {language === 'my' ? '၊ ' : ', '}
                {getCityLabel(listing.township.city, language)}
              </span>
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {listing.bedrooms !== null && (
                <span className="flex items-center gap-1">
                  <BedDouble className="size-3.5" />
                  {t('common.bedrooms', { count: listing.bedrooms })}
                </span>
              )}
              {listing.bathrooms !== null && (
                <span className="flex items-center gap-1">
                  <Bath className="size-3.5" />
                  {t('common.bathrooms', { count: listing.bathrooms })}
                </span>
              )}
              {listing.areaSqft !== null && (
                <span className="flex items-center gap-1">
                  <Maximize2 className="size-3.5" />
                  {t('common.sqft', { area: listing.areaSqft.toLocaleString() })}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t pt-2.5 text-xs">
              <span className="truncate text-muted-foreground">{listing.owner.name}</span>
              {listing.owner.isVerifiedAgent && <VerifiedBadge className="shrink-0 text-[11px]" />}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
