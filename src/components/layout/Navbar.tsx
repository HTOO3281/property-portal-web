import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import {
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  UserCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useAuth } from '@/context/auth'
import { cn } from '@/lib/utils'

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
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
            <span className="hidden sm:inline">Myanmar Property Portal</span>
            <span className="sm:hidden">Property Portal</span>
          </Link>

          <nav className="hidden md:flex items-center gap-5">
            <NavLink to="/buy" className={navLinkClass}>
              Buy
            </NavLink>
            <NavLink to="/rent" className={navLinkClass}>
              Rent
            </NavLink>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2.5">
          <Button asChild size="sm" variant="default">
            <Link to="/dashboard/listings/new">
              <PlusCircle className="size-4" />
              Post Property
            </Link>
          </Button>

          {isAuthenticated ? (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link to="/dashboard">
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
              </Button>
              {isAdmin && (
                <Button asChild size="sm" variant="ghost">
                  <Link to="/admin">
                    <ShieldCheck className="size-4" />
                    Admin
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
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link to="/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu */}
        <div className="flex md:hidden items-center gap-2">
          <Button asChild size="sm">
            <Link to="/dashboard/listings/new">Post</Link>
          </Button>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open navigation menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Building2 className="size-5 text-primary" />
                  Property Portal
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-2 px-4">
                <Button asChild variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                  <Link to="/buy">Buy Property</Link>
                </Button>
                <Button asChild variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                  <Link to="/rent">Rent Property</Link>
                </Button>
                <Button asChild variant="default" className="justify-start mt-1" onClick={() => setMobileOpen(false)}>
                  <Link to="/dashboard/listings/new">
                    <PlusCircle className="size-4" />
                    Post Property
                  </Link>
                </Button>

                <div className="my-3 border-t" />

                {isAuthenticated ? (
                  <>
                    <p className="px-3 py-1 text-xs font-medium text-muted-foreground truncate">
                      Signed in as {user?.name}
                    </p>
                    <Button asChild variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                      <Link to="/dashboard">
                        <LayoutDashboard className="size-4" />
                        My Listings
                      </Link>
                    </Button>
                    <Button asChild variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                      <Link to="/dashboard/profile">
                        <UserCircle className="size-4" />
                        Profile &amp; Agent Verification
                      </Link>
                    </Button>
                    {isAdmin && (
                      <Button asChild variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                        <Link to="/admin">
                          <ShieldCheck className="size-4" />
                          Admin Panel
                        </Link>
                      </Button>
                    )}
                    <Button variant="outline" className="justify-start mt-2" onClick={handleLogout}>
                      <LogOut className="size-4" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline" className="justify-start" onClick={() => setMobileOpen(false)}>
                      <Link to="/login">Login</Link>
                    </Button>
                    <Button asChild variant="secondary" className="justify-start" onClick={() => setMobileOpen(false)}>
                      <Link to="/register">Register</Link>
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
