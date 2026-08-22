import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Truck, Fuel, Wrench, Cog, Menu, X, LogOut, UploadCloud,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import clsx from 'clsx'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/unit', label: 'Unit Alat', icon: Truck },
  { to: '/solar', label: 'Solar / BBM', icon: Fuel },
  { to: '/maintenance', label: 'Maintenance', icon: Wrench },
  { to: '/sparepart', label: 'Sparepart', icon: Cog },
  { to: '/import', label: 'Import Data', icon: UploadCloud },
]

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-base-50">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-base-200 bg-white/90 backdrop-blur px-4 py-3 lg:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          aria-label="Buka menu"
          className="rounded-lg p-2 text-base-900 hover:bg-base-100"
        >
          <Menu size={22} />
        </button>
        <span className="font-display text-sm font-semibold gradient-text">Fleet Monitor</span>
        <div className="w-9" />
      </div>

      {/* Sidebar (mobile overlay) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-base-900/40" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-white p-4 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <Brand />
              <button
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup menu"
                className="rounded-lg p-2 text-base-800/60 hover:bg-base-100"
              >
                <X size={20} />
              </button>
            </div>
            <Nav onNavigate={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:flex">
        {/* Sidebar (desktop) */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-base-200 lg:bg-white lg:px-4 lg:py-6 lg:sticky lg:top-0 lg:h-screen">
          <div className="mb-8 px-2">
            <Brand />
          </div>
          <Nav />
          <div className="mt-auto border-t border-base-200 pt-4 px-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-sm font-semibold text-white">
                {currentUser?.nama?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-base-900">{currentUser?.nama}</p>
                <p className="truncate text-xs text-base-800/45">@{currentUser?.username}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-3 flex items-center gap-2 text-sm text-base-800/60 hover:text-danger-600"
            >
              <LogOut size={15} /> Keluar
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-sm shadow-brand-500/30">
        <Fuel size={18} strokeWidth={2.2} />
      </div>
      <div className="leading-tight">
        <p className="font-display text-sm font-semibold text-base-900">Fleet Monitor</p>
        <p className="text-[11px] text-base-800/45">Solar · Maintenance · Sparepart</p>
      </div>
    </div>
  )
}

function Nav({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-brand-50 text-brand-600'
                : 'text-base-800/70 hover:bg-base-100 hover:text-base-900'
            )
          }
        >
          <Icon size={17} strokeWidth={2} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
