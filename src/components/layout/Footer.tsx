import { Link } from 'react-router'
import { Building2 } from 'lucide-react'
import { useLanguage } from '@/context/language'
import { getCityLabel } from '@/lib/constants'

export function Footer() {
  const { language, t } = useLanguage()

  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <Building2 className="size-4 text-primary" />
            <span>HTOO Property Portal</span>
          </Link>
          <p className="text-xs text-muted-foreground">{t('footer.tagline')}</p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link to="/buy" className="hover:text-foreground transition-colors">
            {t('nav.buy')}
          </Link>
          <Link to="/rent" className="hover:text-foreground transition-colors">
            {t('nav.rent')}
          </Link>
          <Link to="/buy?city=yangon" className="hover:text-foreground transition-colors">
            {getCityLabel({ slug: 'yangon', name: 'Yangon' }, language)}
          </Link>
          <Link to="/buy?city=mandalay" className="hover:text-foreground transition-colors">
            {getCityLabel({ slug: 'mandalay', name: 'Mandalay' }, language)}
          </Link>
          <Link to="/dashboard/listings/new" className="hover:text-foreground transition-colors">
            {t('nav.postProperty')}
          </Link>
        </nav>
      </div>
    </footer>
  )
}
