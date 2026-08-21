import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_NOTIFICATIONS } from '@/lib/mockData'
import type { Notification } from '@/types'

export const notificationService = {
  async getNotifications(_userId?: string): Promise<Notification[]> {
    if (!isSupabaseConfigured()) return MOCK_NOTIFICATIONS

    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })

      if (error || !data || data.length === 0) return MOCK_NOTIFICATIONS

      return (data as any[]).map((n: any) => ({
        id: n.id,
        user_id: n.user_id,
        type: n.type,
        title: n.title,
        body: n.message,
        read_at: n.is_read ? n.updated_at : undefined,
        created_at: n.created_at,
      }))
    } catch {
      return MOCK_NOTIFICATIONS
    }
  },

  async markAsRead(notificationId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await (supabase
        .from('notifications') as any)
        .update({
          is_read: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', notificationId)

      return !error
    } catch {
      return false
    }
  },

  async markAllAsRead(userId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await (supabase
        .from('notifications') as any)
        .update({
          is_read: true,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)

      return !error
    } catch {
      return false
    }
  },

  /**
   * Subscribes to Supabase Realtime alerts.
   */
  subscribeToNotifications(userId: string, onNewNotification: (notif: Notification) => void) {
    if (!isSupabaseConfigured()) return { unsubscribe: () => {} }

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const row = payload.new as any
          onNewNotification({
            id: row.id,
            user_id: row.user_id,
            type: row.type,
            title: row.title,
            body: row.message,
            read_at: undefined,
            created_at: row.created_at,
          })
        }
      )
      .subscribe()

    return {
      unsubscribe: () => {
        supabase.removeChannel(channel)
      },
    }
  },
}
