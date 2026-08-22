import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, CalendarDays, BookOpen, Users, CalendarCheck, FileCheck,
  Award, FileSpreadsheet, FolderOpen, ListTodo, Megaphone,
  Calendar, ShieldAlert, User, LogOut, Sparkles, Menu, X
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useState } from 'react'

const FACULTY_NAV_ITEMS = [
  { path: '/faculty/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/faculty/timetable', label: 'Timetable', icon: CalendarDays },
  { path: '/faculty/classes', label: 'My Classes', icon: BookOpen },
  { path: '/faculty/students', label: 'Students', icon: Users },
  { path: '/faculty/attendance', label: 'Attendance', icon: CalendarCheck },
  { path: '/faculty/assignments', label: 'Assignments', icon: FileCheck },
  { path: '/faculty/assessments', label: 'Exams', icon: Award },
  { path: '/faculty/gradebook', label: 'Gradebook', icon: FileSpreadsheet },
  { path: '/faculty/materials', label: 'Materials', icon: FolderOpen },
  { path: '/faculty/planner', label: 'Planner', icon: ListTodo },
  { path: '/faculty/announcements', label: 'Notices', icon: Megaphone },
  { path: '/faculty/at-risk', label: 'At-Risk Alerts', icon: ShieldAlert },
  { path: '/faculty/profile', label: 'Profile', icon: User },
]

export function FacultyLayout() {
  const { user, logout } = useAuth()
  const profile = user?.profile
  const faculty = user?.faculty
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const displayName = profile?.name || 'Prof. Firdaus'
  const displayDesignation = faculty?.designation || 'Senior Professor'
  const initial = displayName.charAt(0).toUpperCase()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">
      {/* Floating Top Navigation Dock */}
      <header className="sticky top-0 z-40 w-full px-3 sm:px-6 lg:px-8 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur-xl transition-colors">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo & Role Badge */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <NavLink to="/faculty/dashboard" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold shadow-md group-hover:scale-105 transition-transform flex-shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-sm font-extrabold tracking-tight hidden sm:inline text-[var(--text-primary)]">CAMPUS.AI</span>
            </NavLink>

            <div className="o-cite hidden md:inline-flex">
              <span className="green-dot" />
              <span className="text-[10px] font-mono text-[var(--text-secondary)]">FACULTY</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] p-1 rounded-2xl shadow-inner max-w-3xl overflow-x-auto no-scrollbar">
            {FACULTY_NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path || (item.path !== '/faculty/dashboard' && location.pathname.startsWith(item.path))
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm font-bold scale-[1.02]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          {/* Right: Theme Toggle, Profile, Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <ThemeToggle />

            {/* Profile Avatar Capsule */}
            <NavLink
              to="/faculty/profile"
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-all"
            >
              <div className="w-6 h-6 rounded-xl bg-black text-white dark:bg-white dark:text-black font-bold text-xs flex items-center justify-center">
                {initial}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold leading-tight truncate max-w-[100px] text-[var(--text-primary)]">{displayName}</span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono leading-none truncate max-w-[100px]">{displayDesignation}</span>
              </div>
            </NavLink>

            {/* Logout Trigger */}
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-muted)] transition-colors lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden pt-3 pb-2 border-t border-[var(--border-subtle)] mt-3 grid grid-cols-3 sm:grid-cols-4 gap-1.5 animate-in fade-in duration-150">
            {FACULTY_NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-xl text-center text-[11px] font-semibold transition-all ${
                    isActive
                      ? 'bg-black text-white dark:bg-white dark:text-black font-bold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-card-muted)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        )}
      </header>

      {/* Main Workspace Viewport */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Outlet />
      </main>

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Confirm Logout"
        message="Are you sure you want to logout of your Faculty account?"
        confirmText="Confirm Logout"
        cancelText="Cancel"
      />
    </div>
  )
}
