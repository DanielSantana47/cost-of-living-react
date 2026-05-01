import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Building2, Trophy, Scale, BarChart3, Globe } from 'lucide-react'

const links = [
  { to: '/',              icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/cities',        icon: Building2,       label: 'Cities' },
  { to: '/rankings',      icon: Trophy,          label: 'Rankings' },
  { to: '/compare',       icon: Scale,           label: 'Compare' },
  { to: '/affordability', icon: BarChart3,        label: 'Affordability' },
]

export default function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 w-[220px] min-h-screen bg-card border-r border-border flex flex-col z-50 pb-6">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 pt-6 pb-5 border-b border-border mb-2.5">
        <Globe size={22} className="text-cyan flex-shrink-0" />
        <div>
          <p className="font-display text-[1.1rem] font-extrabold tracking-[-0.03em] text-t1 leading-none">LiveCost</p>
          <p className="text-[.65rem] text-t3 tracking-[.06em] uppercase mt-1">Global Dashboard</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-0.5 px-2.5 flex-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
               ${isActive
                 ? 'bg-[rgba(0,212,255,.1)] text-cyan font-semibold shadow-[inset_3px_0_0_#00D4FF]'
                 : 'text-t2 hover:bg-hi hover:text-t1'
               }`
            }
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 mt-auto">
        <div className="flex items-center gap-1.5 font-mono text-[.65rem] text-t3 mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse-glow" />
          API: localhost:8000
        </div>
        <p className="text-[.62rem] text-t3 tracking-wider">Numbeo · 4,874 cities</p>
      </div>
    </aside>
  )
}
