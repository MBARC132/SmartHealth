import { BellRing, ChartNoAxesCombined, Droplets, MapPinned, Radio, Settings, ShieldCheck } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

import type { User } from '../../types'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'

const navItems = [
  { to: '/', label: 'Dashboard', icon: ChartNoAxesCombined },
  { to: '/reports', label: 'Reports', icon: ShieldCheck },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { to: '/alerts', label: 'Alerts', icon: BellRing },
  { to: '/villages', label: 'Villages', icon: MapPinned },
  { to: '/sensors', label: 'Sensor Monitoring', icon: Radio },
  { to: '/predictions', label: 'AI Predictions', icon: Droplets },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function AppShell({
  user,
  darkMode,
  onToggleTheme,
  onLogout,
}: {
  user: User
  darkMode: boolean
  onToggleTheme: () => void
  onLogout: () => void
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:grid-cols-[290px_1fr]">
        <aside className="border-r border-border bg-slate-950 px-6 py-8 text-slate-100">
          <div className="mb-10">
            <p className="font-display text-3xl font-bold">JalRakshak</p>
            <p className="mt-2 text-sm text-slate-300">AI-powered rural waterborne disease surveillance</p>
          </div>

          <div className="mb-8 rounded-3xl bg-white/10 p-4">
            <p className="text-sm text-slate-300">{user.role}</p>
            <p className="mt-1 text-lg font-semibold">{user.full_name}</p>
            <p className="text-xs text-slate-400">{user.email}</p>
          </div>

          <nav className="space-y-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition',
                    isActive ? 'bg-sky-500 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white',
                  ].join(' ')
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="relative overflow-hidden">
          <div className="absolute inset-0 bg-grid bg-[size:22px_22px] opacity-40" />
          <div className="relative px-4 py-4 sm:px-6 lg:px-10">
            <header className="mb-8 flex flex-col gap-4 rounded-[28px] border border-border bg-card/90 p-5 backdrop-blur md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Smart Community Health Monitoring & Early Warning System</p>
                <h1 className="font-display text-3xl font-bold tracking-tight">Water quality, outbreak risk, and field intelligence</h1>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone="alert">Live polling active</Badge>
                <Button variant="outline" onClick={onToggleTheme}>
                  {darkMode ? 'Light mode' : 'Dark mode'}
                </Button>
                <Button variant="secondary" onClick={onLogout}>
                  Sign out
                </Button>
              </div>
            </header>

            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
