import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Megaphone, GraduationCap, FileCheck,
  CalendarCheck, Calendar, Briefcase, FileText, User, Bell,
  LogOut, Sparkles, Menu, X
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { useState } from 'react'

const NAV_ITEMS = [
  { path: '/student/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/student/announcements', label: 'Notices', icon: Megaphone },
  { path: '/student/academics', label: 'Academics', icon: GraduationCap },
  { path: '/student/assignments', label: 'Assignments', icon: FileCheck },
  { path: '/student/attendance', label: 'Attendance', icon: CalendarCheck },
  { path: '/student/events', label: 'Events', icon: Calendar },
  { path: '/student/placements', label: 'Placements', icon: Briefcase },
  { path: '/student/applications', label: 'Applications', icon: FileText },
  { path: '/student/profile', label: 'Profile', icon: User },
]

export function StudentLayout() {
  const { user, logout } = useAuth()
  const profile = user?.profile
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">
      {/* Floating Top Navigation Dock */}
      <header className="sticky top-0 z-40 w-full px-3 sm:px-6 lg:px-8 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Logo & Role Badge */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <NavLink to="/student/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold shadow-sm flex-shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-sm font-extrabold tracking-tight hidden sm:inline">CAMPUS.AI</span>
            </NavLink>

            <div className="o-cite hidden md:inline-flex">
              <span className="green-dot" />
              <span className="text-[10px] font-mono">STUDENT</span>
            </div>
          </div>

          {/* Center: Desktop Navigation Links (Pill Style) */}
          <nav className="hidden lg:flex items-center gap-1 bg-[var(--bg-card)] border border-[var(--border-strong)] p-1 rounded-full overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          {/* Right: Controls & User Capsule */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <ThemeToggle />

            <NavLink
              to="/student/notifications"
              className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] transition-colors relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-black dark:bg-white" />
            </NavLink>

            {/* User Capsule */}
            <div className="flex items-center gap-2 pl-1.5 pr-2.5 sm:pr-3 py-1 bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-full">
              <div className="w-6 h-6 rounded-full bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                {profile?.name?.charAt(0) || 'S'}
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-bold block leading-none max-w-[90px] truncate">{profile?.name || 'Student'}</span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono leading-none">Sem 6</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>

            {/* Mobile / Tablet Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden pt-3 pb-2 border-t border-[var(--border-subtle)] mt-3">
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`p-2.5 rounded-2xl text-xs font-medium flex flex-col items-center gap-1.5 transition-colors ${
                      isActive
                        ? 'bg-black text-white dark:bg-white dark:text-black font-bold shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[11px]">{item.label}</span>
                  </NavLink>
                )
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6 z-10">
        <Outlet />
      </main>

      {/* Minimal Responsive Footer */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
        <div className="flex items-center gap-2 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white" />
          <span>Student Portal · Class of 2026</span>
        </div>
        <div className="text-center sm:text-right">
          Developed by <strong className="text-[var(--text-primary)]">Sujeet, Daksh, Firdaus, Neha, Dhiraj, Arsh, Prathamesh, Shreya, Srushti</strong>
        </div>
      </footer>
    </div>
  )
}
