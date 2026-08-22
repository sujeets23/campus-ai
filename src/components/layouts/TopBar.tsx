import { useState, useRef, useEffect } from 'react'
import { Search, Bell, GraduationCap, LogOut, User, Settings, X } from 'lucide-react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, getInitials, formatDateTime } from '@/lib/utils'
import { useNotifications, useAnnouncements, useAssignments, useEvents } from '@/hooks/useCampusData'

export function TopBar() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()
  const [showProfile, setShowProfile] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  const { data: notifications = [] } = useNotifications(user?.profile?.id)
  const { data: announcements = [] } = useAnnouncements(user?.profile?.id)
  const { data: assignments = [] } = useAssignments()
  const { data: events = [] } = useEvents()

  const userNotifications = notifications.filter((n) => !n.read_at)
  const unreadCount = userNotifications.length

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfile(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setShowSearch(true)
      }
      if (e.key === 'Escape') {
        setShowSearch(false)
        setSearchQuery('')
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  // Live search results
  const searchResults = searchQuery.length > 1 ? [
    ...announcements.filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 2).map(a => ({ type: 'Announcement', title: a.title, to: '/student/announcements' })),
    ...assignments.filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 2).map(a => ({ type: 'Assignment', title: a.title, to: '/student/assignments' })),
    ...events.filter(e => e.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 2).map(e => ({ type: 'Event', title: e.title, to: '/student/events' })),
  ] : []

  return (
    <>
      <header className="h-16 bg-[var(--bg-card)] border-b border-[var(--border-subtle)] flex items-center px-4 sm:px-6 gap-4 flex-shrink-0 sticky top-0 z-30">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-2 mr-2">
          <div className="w-7 h-7 bg-black text-white dark:bg-white dark:text-black rounded-lg flex items-center justify-center">
            <GraduationCap className="w-4 h-4" />
          </div>
        </div>

        {/* Search bar */}
        <button
          onClick={() => setShowSearch(true)}
          className="flex-1 max-w-md flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors text-left"
        >
          <Search className="w-4 h-4 flex-shrink-0" />
          <span className="hidden sm:block">Search anything...</span>
          <span className="sm:hidden">Search</span>
          <kbd className="hidden sm:flex ml-auto items-center gap-1 text-[10px] font-mono bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded px-1.5 py-0.5 text-[var(--text-muted)]">
            <span>⌘</span><span>K</span>
          </kbd>
        </button>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] transition-colors"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-current rounded-full" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-strong)] shadow-2xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
                  <h3 className="font-bold text-[var(--text-primary)] text-xs">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="mono-pill text-[10px]">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <p className="text-center text-xs text-[var(--text-muted)] py-8">No notifications</p>
                  ) : (
                    notifications.slice(0, 6).map((notif) => (
                      <div
                        key={notif.id}
                        className={cn(
                          'px-4 py-3 hover:bg-[var(--bg-card-hover)] transition-colors border-b border-[var(--border-subtle)] cursor-pointer',
                          !notif.read_at && 'bg-[var(--bg-card-muted)]'
                        )}
                      >
                        <div className="flex items-start gap-2">
                          {!notif.read_at && (
                            <div className="w-2 h-2 bg-[var(--text-primary)] rounded-full mt-1.5 flex-shrink-0" />
                          )}
                          <div className={cn(!notif.read_at ? '' : 'pl-4')}>
                            <p className="text-xs font-bold text-[var(--text-primary)]">{notif.title}</p>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">{notif.body}</p>
                            <p className="text-[10px] text-[var(--text-muted)] font-mono mt-1">{formatDateTime(notif.created_at)}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="px-4 py-2 border-t border-[var(--border-subtle)]">
                  <Link
                    to="/student/notifications"
                    className="text-xs text-[var(--text-primary)] hover:underline font-bold"
                    onClick={() => setShowNotifications(false)}
                  >
                    View all notifications →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-black text-white dark:bg-white dark:text-black border border-[var(--border-strong)] transition-all cursor-pointer"
            >
              {getInitials(user?.profile?.name ?? 'U')}
            </button>

            {showProfile && (
              <div className="absolute right-0 mt-2 w-56 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-strong)] shadow-2xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
                  <p className="text-xs font-bold text-[var(--text-primary)]">{user?.profile?.name}</p>
                  <p className="text-[10px] text-[var(--text-muted)] font-mono">{user?.profile?.email}</p>
                  <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 capitalize font-mono">{role?.replace('_', ' ')}</p>
                </div>
                <div className="p-1 space-y-0.5">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-card-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global search modal */}
      {showSearch && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-[15vh]" onClick={() => setShowSearch(false)}>
          <div className="w-full max-w-xl mx-4 bg-[var(--bg-card)] rounded-3xl border border-[var(--border-strong)] shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
              <Search className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search announcements, assignments, events..."
                className="flex-1 text-xs text-[var(--text-primary)] outline-none bg-transparent placeholder:text-[var(--text-muted)]"
              />
              <button onClick={() => setShowSearch(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto custom-scrollbar">
              {searchQuery.length > 1 && searchResults.length === 0 && (
                <p className="text-xs text-[var(--text-muted)] text-center py-8">No results for "{searchQuery}"</p>
              )}
              {searchResults.map((result, i) => (
                <Link
                  key={i}
                  to={result.to}
                  onClick={() => { setShowSearch(false); setSearchQuery('') }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-card-hover)] transition-colors border-b border-[var(--border-subtle)] last:border-0"
                >
                  <span className="mono-pill text-[10px]">{result.type}</span>
                  <span className="text-xs text-[var(--text-primary)] font-medium truncate">{result.title}</span>
                </Link>
              ))}
              {searchQuery.length <= 1 && (
                <div className="px-4 py-4 space-y-2">
                  <p className="text-[10px] font-mono uppercase text-[var(--text-muted)] mb-2">Quick navigation</p>
                  {[
                    { label: 'Student Dashboard', to: '/student/dashboard' },
                    { label: 'Faculty Dashboard', to: '/faculty/dashboard' },
                    { label: 'Admin Console', to: '/admin/dashboard' },
                    { label: 'Placement Portal', to: '/placement/dashboard' },
                  ].map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setShowSearch(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
                    >
                      <span>→</span>
                      <span>{link.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
