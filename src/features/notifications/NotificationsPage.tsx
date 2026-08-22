import { useEffect } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { formatDateTime } from '@/lib/utils'
import { Bell, CheckCheck, Trash2, AlertTriangle, Megaphone, ClipboardList, Briefcase, MessageSquare } from 'lucide-react'
import { useNotifications } from '@/hooks/useCampusData'
import { notificationService } from '@/services/notificationService'
import { useQueryClient } from '@tanstack/react-query'
import type { NotificationType } from '@/types'

export function NotificationsPage() {
  const { user } = useAuth()
  const currentUserId = user?.profile?.id
  const queryClient = useQueryClient()

  const { data: notifications = [] } = useNotifications(currentUserId)

  useEffect(() => {
    if (!currentUserId) return

    const sub = notificationService.subscribeToNotifications(currentUserId, () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', currentUserId] })
    })

    return () => {
      sub.unsubscribe()
    }
  }, [currentUserId, queryClient])

  const markAllRead = async () => {
    if (currentUserId) {
      await notificationService.markAllAsRead(currentUserId)
      queryClient.invalidateQueries({ queryKey: ['notifications', currentUserId] })
    }
  }

  const markSingle = async (id: string) => {
    await notificationService.markAsRead(id)
    queryClient.invalidateQueries({ queryKey: ['notifications', currentUserId] })
  }

  const getTypeIcon = (type: NotificationType) => {
    switch (type) {
      case 'attendance_warning':
        return <AlertTriangle className="w-4 h-4 text-[var(--text-primary)]" />
      case 'announcement':
        return <Megaphone className="w-4 h-4 text-[var(--text-primary)]" />
      case 'assignment':
        return <ClipboardList className="w-4 h-4 text-[var(--text-primary)]" />
      case 'placement':
        return <Briefcase className="w-4 h-4 text-[var(--text-primary)]" />
      case 'message':
        return <MessageSquare className="w-4 h-4 text-[var(--text-primary)]" />
      default:
        return <Bell className="w-4 h-4 text-[var(--text-primary)]" />
    }
  }

  const unreadCount = notifications.filter((n) => !n.read_at).length

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Bell className="w-6 h-6" />
            Notifications Center
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            You have <span className="font-bold text-[var(--text-primary)] font-mono">{unreadCount} unread</span> alerts
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="mono-btn-secondary py-2 px-3 text-xs"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="bento-card divide-y divide-[var(--border-subtle)] overflow-hidden">
        {notifications.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2" />
            <p className="font-semibold text-[var(--text-primary)]">All caught up!</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">No notifications at the moment</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => markSingle(notif.id)}
              className={`p-4 flex items-start gap-4 transition-colors cursor-pointer ${
                !notif.read_at ? 'bg-[var(--bg-card-muted)] hover:bg-[var(--bg-card-hover)]' : 'hover:bg-[var(--bg-card-hover)]'
              }`}
            >
              <div className="p-2.5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] shadow-xs flex-shrink-0 mt-0.5">
                {getTypeIcon(notif.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[var(--text-primary)] truncate">{notif.title}</h4>
                  <span className="text-[11px] text-[var(--text-muted)] whitespace-nowrap font-mono">
                    {formatDateTime(notif.created_at)}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{notif.body}</p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation()
                  markSingle(notif.id)
                }}
                className="text-[var(--text-muted)] hover:text-red-500 p-1 rounded-lg transition-colors cursor-pointer"
                title="Dismiss"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
