import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Bot, Megaphone, CalendarDays, CheckSquare,
  ClipboardList, BarChart2, Calendar, Wrench, Activity,
  MessageSquare, Briefcase, Settings, LogOut, GraduationCap,
  Users, Shield, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, getInitials } from '@/lib/utils'
import { useState } from 'react'
import type { UserRole } from '@/types'

interface NavItem {
  to: string
  icon: React.ElementType
  label: string
  roles: UserRole[]
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['student'] },
  { to: '/faculty', icon: LayoutDashboard, label: 'Dashboard', roles: ['faculty'] },
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin'] },
  { to: '/placement-officer', icon: LayoutDashboard, label: 'Dashboard', roles: ['placement_officer'] },
  { to: '/ai', icon: Bot, label: 'CampusAI', roles: ['student', 'faculty', 'admin'] },
  { to: '/announcements', icon: Megaphone, label: 'Announcements', roles: ['student', 'faculty', 'admin', 'placement_officer'] },
  { to: '/timetable', icon: CalendarDays, label: 'Timetable', roles: ['student', 'faculty'] },
  { to: '/attendance', icon: CheckSquare, label: 'Attendance', roles: ['student', 'faculty'] },
  { to: '/assignments', icon: ClipboardList, label: 'Assignments', roles: ['student', 'faculty'] },
  { to: '/results', icon: BarChart2, label: 'Results', roles: ['student'] },
  { to: '/events', icon: Calendar, label: 'Events', roles: ['student', 'faculty', 'admin'] },
  { to: '/workshops', icon: Wrench, label: 'Workshops', roles: ['student', 'faculty', 'admin'] },
  { to: '/activities', icon: Activity, label: 'Activities', roles: ['student'] },
  { to: '/messages', icon: MessageSquare, label: 'Messages', roles: ['student', 'faculty', 'admin'] },
  { to: '/placements', icon: Briefcase, label: 'Placements', roles: ['student', 'placement_officer'] },
  { to: '/users', icon: Users, label: 'Users', roles: ['admin'] },
  { to: '/admin/settings', icon: Shield, label: 'Admin Settings', roles: ['admin'] },
]

export function Sidebar() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)

  const filteredNav = NAV_ITEMS.filter(
    (item) => role && item.roles.includes(role)
  )

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const avatarBg = ['bg-indigo-100 text-indigo-700', 'bg-emerald-100 text-emerald-700', 'bg-rose-100 text-rose-700', 'bg-amber-100 text-amber-700']
  const roleIndex = ['student', 'faculty', 'admin', 'placement_officer'].indexOf(role ?? '')
  const avatarClass = avatarBg[roleIndex] ?? avatarBg[0]

  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col h-screen bg-white border-r border-gray-100 transition-all duration-300 flex-shrink-0',
        collapsed ? 'w-[72px]' : 'w-[240px]'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center h-16 border-b border-gray-100 flex-shrink-0', collapsed ? 'justify-center px-2' : 'px-5 gap-3')}>
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <span className="font-semibold text-gray-900 text-sm">CampusAI</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 custom-scrollbar">
        <ul className={cn('space-y-0.5', collapsed ? 'px-2' : 'px-3')}>
          {filteredNav.map((item) => (
            <li key={`${item.to}-${item.roles.join()}`}>
              <NavLink
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg text-sm font-medium transition-all',
                    collapsed ? 'justify-center w-10 h-10 mx-auto' : 'px-3 py-2.5',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )
                }
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom section */}
      <div className={cn('border-t border-gray-100 py-3', collapsed ? 'px-2' : 'px-3')}>
        {/* Settings */}
        <NavLink
          to="/settings"
          title={collapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg text-sm font-medium transition-all mb-1',
              collapsed ? 'justify-center w-10 h-10 mx-auto' : 'px-3 py-2.5',
              isActive
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            )
          }
        >
          <Settings className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Settings</span>}
        </NavLink>

        {/* User profile */}
        <div className={cn('flex items-center rounded-lg p-2 mt-2', collapsed ? 'justify-center' : 'gap-3')}>
          <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0', avatarClass)}>
            {getInitials(user?.profile.name ?? 'U')}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.profile.name}</p>
              <p className="text-xs text-gray-500 capitalize truncate">{role?.replace('_', ' ')}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogout}
              title="Logout"
              className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'w-full flex items-center justify-center mt-2 p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-all text-xs gap-1'
          )}
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <><ChevronLeft className="w-3.5 h-3.5" /><span>Collapse</span></>}
        </button>
      </div>
    </aside>
  )
}
