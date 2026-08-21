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
        return <AlertTriangle className="w-4 h-4 text-amber-500" />
      case 'announcement':
        return <Megaphone className="w-4 h-4 text-blue-500" />
      case 'assignment':
        return <ClipboardList className="w-4 h-4 text-indigo-500" />
      case 'placement':
        return <Briefcase className="w-4 h-4 text-emerald-500" />
      case 'message':
        return <MessageSquare className="w-4 h-4 text-purple-500" />
      default:
        return <Bell className="w-4 h-4 text-gray-500" />
    }
  }

  const unreadCount = notifications.filter((n) => !n.read_at).length

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-indigo-600" />
            Notifications Center
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            You have <span className="font-semibold text-indigo-600">{unreadCount} unread</span> alerts
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 shadow-sm overflow-hidden">
        {notifications.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="font-semibold text-gray-700">All caught up!</p>
            <p className="text-xs text-gray-400 mt-1">No notifications at the moment</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => markSingle(notif.id)}
              className={`p-4 flex items-start gap-4 transition-colors cursor-pointer ${
                !notif.read_at ? 'bg-indigo-50/40 hover:bg-indigo-50/70' : 'hover:bg-gray-50'
              }`}
            >
              <div className="p-2.5 bg-white rounded-xl border border-gray-100 shadow-xs flex-shrink-0 mt-0.5">
                {getTypeIcon(notif.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-gray-900 truncate">{notif.title}</h4>
                  <span className="text-[11px] text-gray-400 whitespace-nowrap">
                    {formatDateTime(notif.created_at)}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{notif.body}</p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation()
                  markSingle(notif.id)
                }}
                className="text-gray-300 hover:text-rose-500 p-1 rounded-lg transition-colors"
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
