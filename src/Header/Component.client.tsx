'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { LogOut, MessageSquare, UserPlus } from 'lucide-react'

import { Logo } from '@/components/Logo/Logo'
import { LoginIcon, MenuIcon } from '@/components/Icons'
import { cn } from '@/utilities/ui'

export type HeaderNavItem = { label: string; href: string; newTab: boolean }

interface HeaderClientProps {
  variant: 'site' | 'app'
  siteName: string
  subtitle: string
  logoUrl?: string | null
  logoAlt?: string | null
  navItems: HeaderNavItem[]
  labels: { login: string; register: string; chat: string }
}

type MeUser = { id: number | string; name?: string | null; email: string; role?: string | null }

const initialsOf = (name?: string | null, email?: string) => {
  const source = (name || email || '?').trim()
  const parts = source.split(/\s+/).filter(Boolean)
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : source.slice(0, 2)).toUpperCase()
}

export const HeaderClient: React.FC<HeaderClientProps> = ({
  variant,
  siteName,
  subtitle,
  logoUrl,
  logoAlt,
  navItems,
  labels,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [user, setUser] = useState<MeUser | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const isApp = variant === 'app'

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    let cancelled = false
    fetch('/api/users/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) setUser(data?.user || null)
      })
      .catch(() => null)
      .finally(() => !cancelled && setAuthChecked(true))
    return () => {
      cancelled = true
    }
  }, [pathname])

  const handleLogout = async () => {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'include' }).catch(() => null)
    setUser(null)
    router.push('/')
    router.refresh()
  }

  const linkProps = (item: HeaderNavItem) =>
    item.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}

  return (
    <header
      className={cn(
        'w-full bg-white/85 backdrop-blur-md border-b border-slate-200/80 z-40',
        isApp ? 'relative shrink-0' : 'sticky top-0',
      )}
    >
      <div className={cn(isApp ? 'px-3 sm:px-5' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8')}>
        <div className={cn('flex items-center justify-between gap-3', isApp ? 'h-14 sm:h-16' : 'h-16 sm:h-20')}>
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group min-w-0">
            <Logo loading="eager" priority="high" src={logoUrl} alt={logoAlt} size={isApp ? 'sm' : 'md'} />
            <div className="flex flex-col min-w-0">
              <span
                className={cn(
                  'font-display font-bold text-slate-900 leading-tight tracking-tight truncate',
                  isApp ? 'text-sm' : 'text-base sm:text-lg',
                )}
              >
                {siteName}
              </span>
              {subtitle && (
                <span className="text-[11px] font-medium text-indigo-600 tracking-wide uppercase truncate">
                  {subtitle}
                </span>
              )}
            </div>
          </Link>

          {/* Desktop navigation (from Payload Header global) */}
          <nav className={cn('hidden items-center', isApp ? 'lg:flex gap-5' : 'md:flex gap-8')}>
            {navItems.map((item, i) => (
              <Link
                key={i}
                href={item.href}
                {...linkProps(item)}
                className={cn(
                  'text-sm font-medium transition-colors',
                  pathname === item.href ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {!authChecked ? (
              <div className="w-24 h-10 rounded-xl bg-slate-100 animate-pulse" aria-hidden />
            ) : user ? (
              <>
                {pathname !== '/chat' && (
                  <Link
                    href="/chat"
                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-all duration-200"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span className="hidden sm:inline">{labels.chat}</span>
                  </Link>
                )}
                <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
                  <div
                    className="w-8 h-8 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center"
                    title={user.email}
                  >
                    {initialsOf(user.name, user.email)}
                  </div>
                  <span className="text-xs font-semibold text-slate-700 hidden xl:inline max-w-[10rem] truncate">
                    {user.name || user.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Logout"
                  aria-label="Logout"
                  className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-slate-700 hover:text-indigo-700 hover:bg-indigo-50 text-sm font-semibold transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{labels.register}</span>
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm hover:shadow transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  <LoginIcon className="w-4 h-4" />
                  <span>{labels.login}</span>
                </Link>
              </>
            )}

            {navItems.length > 0 && (
              <button
                type="button"
                aria-label="Toggle Menu"
                aria-expanded={mobileOpen}
                className={cn(
                  'p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors',
                  isApp ? 'lg:hidden' : 'md:hidden',
                )}
                onClick={() => setMobileOpen((v) => !v)}
              >
                <MenuIcon className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileOpen && (
        <div className={cn('border-t border-slate-200 bg-white', isApp ? 'lg:hidden absolute inset-x-0 top-full shadow-lg' : 'md:hidden')}>
          <div className="px-4 py-3 space-y-1">
            {navItems.map((item, i) => (
              <Link
                key={i}
                href={item.href}
                {...linkProps(item)}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
              >
                {item.label}
              </Link>
            ))}
            {authChecked && !user && (
              <Link
                href="/register"
                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-indigo-700 hover:bg-indigo-50 sm:hidden"
              >
                {labels.register}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
