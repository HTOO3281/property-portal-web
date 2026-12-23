import { Link } from 'react-router'
import { Building2 } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <Building2 className="size-4 text-primary" />
            <span>Myanmar Property Portal</span>
          </Link>
          <p className="text-xs text-muted-foreground">
            Buy, sell, and rent properties across Yangon &amp; Mandalay. Prices displayed in Lakhs (MMK).
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link to="/buy" className="hover:text-foreground transition-colors">
            Buy
          </Link>
          <Link to="/rent" className="hover:text-foreground transition-colors">
            Rent
          </Link>
          <Link to="/buy?city=yangon" className="hover:text-foreground transition-colors">
            Yangon
          </Link>
          <Link to="/buy?city=mandalay" className="hover:text-foreground transition-colors">
            Mandalay
          </Link>
          <Link to="/dashboard/listings/new" className="hover:text-foreground transition-colors">
            Post Property
          </Link>
        </nav>
      </div>
    </footer>
  )
}
