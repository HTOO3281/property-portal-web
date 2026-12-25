import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import {
  Building2,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sun,
  UserCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useAuth } from '@/context/auth'
import { useLanguage, type Language } from '@/context/language'
import { useTheme } from '@/context/theme'
import { LANGUAGES } from '@/lib/i18n'
import { cn } from '@/lib/utils'

function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage, t } = useLanguage()
  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]

  return (
    <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
      <SelectTrigger
        size="sm"
        data-testid={compact ? 'language-toggle-mobile' : 'language-toggle'}
        aria-label={t('nav.languageLabel')}
        className={cn(
          'gap-1.5 border-input bg-background px-2.5 text-xs font-medium',
          compact ? 'w-[76px]' : 'w-[108px]',
        )}
      >
        <Globe className="size-3.5 shrink-0 text-muted-foreground" />
        <SelectValue>{compact ? current.short : current.label}</SelectValue>
      </SelectTrigger>
      <SelectContent align="end">
        {LANGUAGES.map((lang) => (
          <SelectItem key={lang.code} value={lang.code}>
            <span className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground w-5">{lang.short}</span>
              <span>{lang.label}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setMobileOpen(false)
    navigate('/')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-sm font-medium transition-colors hover:text-primary',
      isActive ? 'text-primary' : 'text-muted-foreground',
    )

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Building2 className="size-4" />
            </span>
            <span className="hidden sm:inline">HTOO Property Portal</span>
            <span className="sm:hidden">HTOO Portal</span>
          </Link>

          <nav className="hidden md:flex items-center gap-5">
            <NavLink to="/buy" className={navLinkClass}>
              {t('nav.buy')}
            </NavLink>
            <NavLink to="/rent" className={navLinkClass}>
              {t('nav.rent')}
            </NavLink>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <LanguageSwitcher />
          <Button
            size="icon"
            variant="ghost"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('nav.switchToLight') : t('nav.switchToDark')}
            title={theme === 'dark' ? t('nav.switchToLight') : t('nav.switchToDark')}
          >
            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
          <Button asChild size="sm" variant="default">
            <Link to="/dashboard/listings/new">
              <PlusCircle className="size-4" />
              {t('nav.postProperty')}
            </Link>
          </Button>

          {isAuthenticated ? (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link to="/dashboard">
                  <LayoutDashboard className="size-4" />
                  {t('nav.dashboard')}
                </Link>
              </Button>
              {isAdmin && (
                <Button asChild size="sm" variant="ghost">
                  <Link to="/admin">
                    <ShieldCheck className="size-4" />
                    {t('nav.admin')}
                  </Link>
                </Button>
              )}
              <Button asChild size="sm" variant="ghost">
                <Link to="/dashboard/profile">
                  <UserCircle className="size-4" />
                  <span className="max-w-28 truncate">{user?.name}</span>
                </Link>
              </Button>
              <Button size="sm" variant="outline" onClick={handleLogout}>
                <LogOut className="size-4" />
                {t('nav.logout')}
              </Button>
            </>
          ) : (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link to="/login">{t('nav.login')}</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link to="/register">{t('nav.register')}</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu */}
        <div className="flex md:hidden items-center gap-1.5">
          <LanguageSwitcher compact />
          <Button
            size="icon"
            variant="ghost"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('nav.switchToLight') : t('nav.switchToDark')}
          >
            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
          <Button asChild size="sm">
            <Link to="/dashboard/listings/new">{t('nav.postShort')}</Link>
          </Button>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label={t('nav.openMenu')}>
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Building2 className="size-5 text-primary" />
                  HTOO Property Portal
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-2 px-4">
                <Button asChild variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                  <Link to="/buy">{t('nav.buy')}</Link>
                </Button>
                <Button asChild variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                  <Link to="/rent">{t('nav.rent')}</Link>
                </Button>
                <Button asChild variant="default" className="justify-start mt-1" onClick={() => setMobileOpen(false)}>
                  <Link to="/dashboard/listings/new">
                    <PlusCircle className="size-4" />
                    {t('nav.postProperty')}
                  </Link>
                </Button>

                <div className="my-3 border-t" />

                {isAuthenticated ? (
                  <>
                    <p className="px-3 py-1 text-xs font-medium text-muted-foreground truncate">
                      {user?.name}
                    </p>
                    <Button asChild variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                      <Link to="/dashboard">
                        <LayoutDashboard className="size-4" />
                        {t('nav.dashboard')}
                      </Link>
                    </Button>
                    <Button asChild variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                      <Link to="/dashboard/profile">
                        <UserCircle className="size-4" />
                        {t('nav.profile')}
                      </Link>
                    </Button>
                    {isAdmin && (
                      <Button asChild variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                        <Link to="/admin">
                          <ShieldCheck className="size-4" />
                          {t('nav.admin')}
                        </Link>
                      </Button>
                    )}
                    <Button variant="outline" className="justify-start mt-2" onClick={handleLogout}>
                      <LogOut className="size-4" />
                      {t('nav.logout')}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline" className="justify-start" onClick={() => setMobileOpen(false)}>
                      <Link to="/login">{t('nav.login')}</Link>
                    </Button>
                    <Button asChild variant="secondary" className="justify-start" onClick={() => setMobileOpen(false)}>
                      <Link to="/register">{t('nav.register')}</Link>
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
