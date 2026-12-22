import {
  LogOut, Menu, PanelLeftClose, PanelLeftOpen, ShieldCheck, X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { NAV_ITEMS } from '@/app/navigation'
import { Button } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

const COLLAPSE_KEY = 'simpos_sidebar_collapsed'

function initials(name?: string) {
  if (!name) return 'S'
  return name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase()
}

export function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === 'true')

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, String(collapsed))
  }, [collapsed])

  const items = NAV_ITEMS.filter((item) => can(user?.role, item.permission))
  const bottomItems = items.slice(0, 4)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const navList = (compact = false, onSelect?: () => void) => (
    <nav className={`space-y-1 ${compact ? 'px-2' : 'px-3'}`} aria-label="Menu utama">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onSelect}
          title={compact ? label : undefined}
          aria-label={compact ? label : undefined}
          className={({ isActive }) =>
            `flex items-center rounded-lg text-sm font-medium transition-colors ${
              compact ? 'justify-center px-2 py-3' : 'gap-3 px-3 py-2.5'
            } ${
              isActive
                ? 'bg-brand-50 text-brand-800 ring-1 ring-brand-100'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`
          }
        >
          <Icon className="h-[18px] w-[18px] shrink-0" />
          {!compact && <span className="truncate">{label}</span>}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-slate-200 bg-white transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className={`flex h-16 shrink-0 items-center border-b border-slate-100 ${collapsed ? 'justify-center px-2' : 'gap-2.5 px-4'}`}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-base font-bold tracking-tight text-slate-900">SIMPOS</p>
              <p className="truncate text-[11px] text-slate-500">Posyandu & Imunisasi</p>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto py-4">{navList(collapsed)}</div>

        <div className={`border-t border-slate-100 ${collapsed ? 'p-2' : 'p-3'}`}>
          {collapsed ? (
            <div className="flex flex-col items-center gap-2">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800"
                title={`${user?.name} · ${user?.roleLabel}`}
              >
                {initials(user?.name)}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-center text-rose-600 hover:bg-rose-50"
                onClick={handleLogout}
                aria-label="Keluar"
                title="Keluar"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-semibold text-brand-800">
                  {initials(user?.name)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800">{user?.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{user?.roleLabel}</p>
                </div>
              </div>
              <p className="mt-2 truncate text-[11px] text-slate-400">{user?.wilayah}</p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 w-full justify-start text-rose-600 hover:bg-rose-50"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" /> Keluar
              </Button>
            </div>
          )}
        </div>
      </aside>

      {/* Content area follows sidebar width */}
      <div className={`flex min-h-screen flex-col transition-[padding] duration-200 ${collapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="hidden lg:inline-flex"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? 'Tampilkan sidebar' : 'Ciutkan sidebar'}
              title={collapsed ? 'Tampilkan sidebar' : 'Ciutkan sidebar'}
            >
              {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
            </Button>

            <div className="hidden h-6 w-px bg-slate-200 lg:block" />

            <div className="flex min-w-0 items-center gap-2">
              <span className="text-sm font-bold tracking-tight text-slate-900">SIMPOS</span>
              <span className="hidden text-[11px] text-slate-500 min-[400px]:inline lg:hidden">Posyandu & Imunisasi</span>
              <span className="hidden text-xs text-slate-500 lg:inline">Manajemen Posyandu & Imunisasi</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Data dummy
            </span>
            <span className="hidden rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-medium text-brand-800 md:inline-flex">
              {user?.roleLabel}
            </span>
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800 lg:hidden"
              title={user?.name}
            >
              {initials(user?.name)}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-500 lg:hidden"
              onClick={handleLogout}
              aria-label="Keluar"
              title="Keluar"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        style={{ gridTemplateColumns: `repeat(${bottomItems.length + 1}, minmax(0, 1fr))` }}
        aria-label="Navigasi bawah"
      >
        {bottomItems.map(({ to, shortLabel, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex min-w-0 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium transition-colors ${
                isActive ? 'text-brand-700' : 'text-slate-500'
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="w-full truncate text-center">{shortLabel}</span>
          </NavLink>
        ))}
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex min-w-0 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium text-slate-500"
        >
          <Menu className="h-5 w-5 shrink-0" />
          <span className="w-full truncate text-center">Lainnya</span>
        </button>
      </nav>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-900/50 lg:hidden"
          onClick={() => setDrawerOpen(false)}
          role="presentation"
        >
          <div
            className="flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">SIMPOS</p>
                  <p className="truncate text-[11px] text-slate-500">Posyandu & Imunisasi</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setDrawerOpen(false)} aria-label="Tutup menu">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">{navList(false, () => setDrawerOpen(false))}</div>
            <div className="border-t border-slate-100 p-4">
              <div className="mb-3 flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">
                  {initials(user?.name)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800">{user?.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{user?.roleLabel} · {user?.wilayah}</p>
                </div>
              </div>
              <Button variant="outline" className="w-full text-rose-600" onClick={handleLogout}>
                <LogOut className="h-4 w-4" /> Keluar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
