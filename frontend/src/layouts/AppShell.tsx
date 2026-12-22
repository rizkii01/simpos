import { LogOut, Menu, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { NAV_ITEMS } from '@/app/navigation'
import { Button } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

export function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const items = NAV_ITEMS.filter((item) => can(user?.role, item.permission))
  const bottomItems = items.slice(0, 4)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const navList = (onSelect?: () => void) => (
    <nav className="space-y-1">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onSelect}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`
          }
        >
          <Icon className="h-4 w-4 shrink-0" />
          {label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-5 lg:flex">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-slate-900">SIMPOS</p>
            <p className="text-[11px] text-slate-500">Posyandu & Imunisasi</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">{navList()}</div>
        <div className="mt-4 rounded-lg bg-slate-50 p-3">
          <p className="truncate text-xs font-semibold text-slate-800">{user?.name}</p>
          <p className="text-[11px] text-slate-500">{user?.roleLabel}</p>
          <p className="mt-0.5 truncate text-[11px] text-slate-400">{user?.wilayah}</p>
          <Button variant="ghost" size="sm" className="mt-2 w-full justify-start text-rose-600 hover:bg-rose-50" onClick={handleLogout}>
            <LogOut className="h-4 w-4" /> Keluar
          </Button>
        </div>
      </aside>

      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:pl-72">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setDrawerOpen(true)} aria-label="Buka menu">
            <Menu className="h-5 w-5" />
          </Button>
          <div>
            <p className="text-sm font-bold text-slate-900 lg:hidden">SIMPOS</p>
            <p className="hidden text-xs text-slate-500 lg:block">Mode pengembangan · data dummy</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-medium text-brand-800 sm:inline">{user?.roleLabel}</span>
          <Button variant="ghost" size="sm" className="lg:hidden" onClick={handleLogout} aria-label="Keluar">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-5 pb-24 lg:pl-4 lg:pb-10">
        <Outlet />
      </main>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid border-t border-slate-200 bg-white lg:hidden"
        style={{ gridTemplateColumns: `repeat(${bottomItems.length + 1}, minmax(0, 1fr))` }}>
        {bottomItems.map(({ to, shortLabel, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${isActive ? 'text-brand-700' : 'text-slate-500'}`}>
            <Icon className="h-5 w-5" />
            {shortLabel}
          </NavLink>
        ))}
        <button onClick={() => setDrawerOpen(true)} className="flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium text-slate-500">
          <Menu className="h-5 w-5" />
          Lainnya
        </button>
      </nav>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex bg-slate-900/50 lg:hidden" onClick={() => setDrawerOpen(false)}>
          <div className="flex h-full w-72 flex-col bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-base font-bold text-slate-900">SIMPOS</p>
                <p className="text-[11px] text-slate-500">{user?.name} · {user?.roleLabel}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setDrawerOpen(false)} aria-label="Tutup menu"><X className="h-4 w-4" /></Button>
            </div>
            <div className="flex-1 overflow-y-auto">{navList(() => setDrawerOpen(false))}</div>
            <Button variant="outline" className="mt-3 w-full text-rose-600" onClick={handleLogout}>
              <LogOut className="h-4 w-4" /> Keluar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
