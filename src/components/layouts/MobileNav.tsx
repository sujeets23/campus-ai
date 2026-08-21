import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Bot, Megaphone, ClipboardList, Briefcase, MessageSquare,
  CalendarDays, BarChart2,
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types'

interface MobileNavItem {
  to: string
  icon: React.ElementType
  label: string
  roles: UserRole[]
}

const MOBILE_NAV: MobileNavItem[] = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Home', roles: ['student'] },
  { to: '/faculty', icon: LayoutDashboard, label: 'Home', roles: ['faculty'] },
  { to: '/admin', icon: LayoutDashboard, label: 'Home', roles: ['admin'] },
  { to: '/placement-officer', icon: LayoutDashboard, label: 'Home', roles: ['placement_officer'] },
  { to: '/timetable', icon: CalendarDays, label: 'Schedule', roles: ['student', 'faculty'] },
  { to: '/assignments', icon: ClipboardList, label: 'Tasks', roles: ['student', 'faculty'] },
  { to: '/ai', icon: Bot, label: 'AI', roles: ['student', 'faculty', 'admin'] },
  { to: '/announcements', icon: Megaphone, label: 'News', roles: ['student', 'faculty', 'admin', 'placement_officer'] },
  { to: '/results', icon: BarChart2, label: 'Results', roles: ['student'] },
  { to: '/placements', icon: Briefcase, label: 'Jobs', roles: ['student', 'placement_officer'] },
  { to: '/messages', icon: MessageSquare, label: 'Messages', roles: ['student', 'faculty', 'admin'] },
]

export function MobileNav() {
  const { role } = useAuth()
  const items = MOBILE_NAV.filter((item) => role && item.roles.includes(role)).slice(0, 5)

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
      <div className="flex items-center justify-around px-2 py-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 px-3 py-2 rounded-lg transition-all min-w-[52px]',
                isActive ? 'text-indigo-600' : 'text-gray-500'
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={cn('w-5 h-5', isActive && 'scale-110')} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
