import { useState } from 'react'
import { Bell, CheckCheck, Trash2, Calendar, Megaphone, CheckSquare, ClipboardList, Briefcase, MessageSquare } from 'lucide-react'
import { MOCK_NOTIFICATIONS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentNotifications() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS)

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read_at: new Date().toISOString() })))
  }

  const clearAll = () => {
    setNotifications([])
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'announcement':
        return <Megaphone className="w-4 h-4 text-indigo-600" />
      case 'attendance_warning':
        return <CheckSquare className="w-4 h-4 text-rose-600" />
      case 'assignment':
        return <ClipboardList className="w-4 h-4 text-amber-600" />
      case 'placement':
        return <Briefcase className="w-4 h-4 text-purple-600" />
      default:
        return <MessageSquare className="w-4 h-4 text-blue-600" />
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Notifications</h1>
          <p className="text-xs text-slate-500 mt-1">Alerts, attendance notifications, and placement updates</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
          <button
            onClick={clearAll}
            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Clear all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-slate-400 text-xs">
            No notifications available.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`bg-white p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                !n.read_at ? 'border-indigo-200 bg-indigo-50/10' : 'border-slate-200/80'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-slate-900 truncate">{n.title}</h3>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">{formatDate(n.created_at)}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{n.body}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
