import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Megaphone, Users, BookOpen, GraduationCap,
  Building2, Library, Calendar, Briefcase, FileText, Settings,
  LogOut, Sparkles, Plus, Menu, X
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { useState } from 'react'

const ADMIN_NAV_ITEMS = [
  { path: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/admin/announcements', label: 'Broadcasts', icon: Megaphone },
  { path: '/admin/users', label: 'Users', icon: Users },
  { path: '/admin/students', label: 'Students', icon: GraduationCap },
  { path: '/admin/faculty', label: 'Faculty', icon: BookOpen },
  { path: '/admin/departments', label: 'Departments', icon: Building2 },
  { path: '/admin/courses', label: 'Courses', icon: Library },
  { path: '/admin/academics', label: 'Timetable', icon: Calendar },
  { path: '/admin/events', label: 'Events', icon: Calendar },
  { path: '/admin/placements', label: 'Placements', icon: Briefcase },
  { path: '/admin/reports', label: 'Audit', icon: FileText },
  { path: '/admin/settings', label: 'Settings', icon: Settings },
]

export function AdminLayout() {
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
          {/* Logo & Role Badge */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <NavLink to="/admin/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold shadow-sm flex-shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-sm font-extrabold tracking-tight hidden sm:inline">CAMPUS.AI</span>
            </NavLink>

            <div className="o-cite hidden md:inline-flex">
              <span className="green-dot" />
              <span className="text-[10px] font-mono">ADMIN ROOT</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1 bg-[var(--bg-card)] border border-[var(--border-strong)] p-1 rounded-full overflow-x-auto no-scrollbar">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 flex items-center gap-1.5 ${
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

          {/* Right Action & Admin Pill */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <ThemeToggle />

            {/* Quick Action Button */}
            <NavLink
              to="/admin/users"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-black text-white dark:bg-white dark:text-black hover:opacity-90 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Manage Users</span>
            </NavLink>

            {/* User Capsule */}
            <div className="flex items-center gap-2 pl-1.5 pr-2.5 sm:pr-3 py-1 bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-full">
              <div className="w-6 h-6 rounded-full bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                {profile?.name?.charAt(0) || 'S'}
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-bold block leading-none max-w-[90px] truncate">{profile?.name || 'Sujeet'}</span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono leading-none">Super Admin</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden pt-3 pb-2 border-t border-[var(--border-subtle)] mt-3">
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {ADMIN_NAV_ITEMS.map((item) => {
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
          <span>Institutional Root Console</span>
        </div>
        <div className="text-center sm:text-right">
          Developed by <strong className="text-[var(--text-primary)]">Sujeet, Daksh, Firdaus, Neha, Dhiraj, Arsh, Prathamesh, Shreya, Srushti</strong>
        </div>
      </footer>
    </div>
  )
}
