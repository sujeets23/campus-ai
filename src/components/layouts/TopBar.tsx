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
    ...announcements.filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 2).map(a => ({ type: 'Announcement', title: a.title, to: '/announcements' })),
    ...assignments.filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 2).map(a => ({ type: 'Assignment', title: a.title, to: '/assignments' })),
    ...events.filter(e => e.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 2).map(e => ({ type: 'Event', title: e.title, to: '/events' })),
  ] : []

  const avatarBg = ['bg-indigo-100 text-indigo-700', 'bg-emerald-100 text-emerald-700', 'bg-rose-100 text-rose-700', 'bg-amber-100 text-amber-700']
  const roleIndex = ['student', 'faculty', 'admin', 'placement_officer'].indexOf(role ?? '')
  const avatarClass = avatarBg[roleIndex] ?? avatarBg[0]

  return (
    <>
      <header className="h-16 bg-white border-b border-gray-100 flex items-center px-4 sm:px-6 gap-4 flex-shrink-0 sticky top-0 z-30">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-2 mr-2">
          <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Search bar */}
        <button
          onClick={() => setShowSearch(true)}
          className="flex-1 max-w-md flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm text-gray-400 hover:bg-gray-100 transition-colors text-left"
        >
          <Search className="w-4 h-4 flex-shrink-0" />
          <span className="hidden sm:block">Search anything...</span>
          <span className="sm:hidden">Search</span>
          <kbd className="hidden sm:flex ml-auto items-center gap-1 text-xs bg-white border border-gray-200 rounded px-1.5 py-0.5 text-gray-400">
            <span>⌘</span><span>K</span>
          </kbd>
        </button>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Bell className="w-4.5 h-4.5 text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-gray-200 shadow-lg z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <h3 className="font-semibold text-gray-900 text-sm">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <p className="text-center text-sm text-gray-500 py-8">No notifications</p>
                  ) : (
                    notifications.slice(0, 6).map((notif) => (
                      <div
                        key={notif.id}
                        className={cn(
                          'px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 cursor-pointer',
                          !notif.read_at && 'bg-indigo-50/30'
                        )}
                      >
                        <div className="flex items-start gap-2">
                          {!notif.read_at && (
                            <div className="w-2 h-2 bg-indigo-500 rounded-full mt-1.5 flex-shrink-0" />
                          )}
                          <div className={cn(!notif.read_at ? '' : 'pl-4')}>
                            <p className="text-sm font-medium text-gray-900">{notif.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notif.body}</p>
                            <p className="text-xs text-gray-400 mt-1">{formatDateTime(notif.created_at)}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="px-4 py-2 border-t border-gray-100">
                  <Link
                    to="/notifications"
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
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
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all',
                'ring-2 ring-offset-1 ring-transparent hover:ring-indigo-300',
                avatarClass
              )}
            >
              {getInitials(user?.profile.name ?? 'U')}
            </button>

            {showProfile && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-gray-200 shadow-lg z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-900">{user?.profile.name}</p>
                  <p className="text-xs text-gray-500">{user?.profile.email}</p>
                  <p className="text-xs text-gray-400 mt-0.5 capitalize">{role?.replace('_', ' ')}</p>
                </div>
                <div className="p-1">
                  <Link
                    to="/profile"
                    onClick={() => setShowProfile(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <User className="w-4 h-4" /> Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setShowProfile(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global search modal */}
      {showSearch && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-[15vh]" onClick={() => setShowSearch(false)}>
          <div className="w-full max-w-xl mx-4 bg-white rounded-xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
              <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search announcements, assignments, events..."
                className="flex-1 text-sm text-gray-900 outline-none placeholder-gray-400"
              />
              <button onClick={() => setShowSearch(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto custom-scrollbar">
              {searchQuery.length > 1 && searchResults.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8">No results for "{searchQuery}"</p>
              )}
              {searchResults.map((result, i) => (
                <Link
                  key={i}
                  to={result.to}
                  onClick={() => { setShowSearch(false); setSearchQuery('') }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{result.type}</span>
                  <span className="text-sm text-gray-700 truncate">{result.title}</span>
                </Link>
              ))}
              {searchQuery.length <= 1 && (
                <div className="px-4 py-6 space-y-2">
                  <p className="text-xs font-medium text-gray-400 mb-3">Quick navigation</p>
                  {[
                    { label: 'Dashboard', to: '/dashboard' },
                    { label: 'CampusAI Assistant', to: '/ai' },
                    { label: 'Announcements', to: '/announcements' },
                    { label: 'Assignments', to: '/assignments' },
                    { label: 'Placements', to: '/placements' },
                  ].map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setShowSearch(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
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
