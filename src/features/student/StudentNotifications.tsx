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
        return <Megaphone className="w-4 h-4 text-[var(--text-primary)]" />
      case 'attendance_warning':
        return <CheckSquare className="w-4 h-4 text-[var(--text-primary)]" />
      case 'assignment':
        return <ClipboardList className="w-4 h-4 text-[var(--text-primary)]" />
      case 'placement':
        return <Briefcase className="w-4 h-4 text-[var(--text-primary)]" />
      default:
        return <MessageSquare className="w-4 h-4 text-[var(--text-primary)]" />
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">System Alerts & Notifications</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Live alerts, attendance warnings, and placement milestones</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={markAllRead}
            className="mono-btn-secondary py-1.5 px-3 text-xs"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
          <button
            onClick={clearAll}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-muted)] transition-colors cursor-pointer border border-[var(--border-subtle)]"
            title="Clear all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="bento-card p-12 text-center text-[var(--text-muted)] text-xs">
            No active notifications.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className="bento-card p-4 sm:p-5 flex items-start gap-3.5 transition-all"
            >
              <div className="w-9 h-9 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center flex-shrink-0 mt-0.5">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-[var(--text-primary)] truncate">{n.title}</h3>
                  <span className="text-[10px] text-[var(--text-muted)] whitespace-nowrap font-mono">{formatDate(n.created_at)}</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{n.body}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
