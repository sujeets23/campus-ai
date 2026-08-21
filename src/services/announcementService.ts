import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_ANNOUNCEMENTS } from '@/lib/mockData'
import type { Announcement } from '@/types'

export const announcementService = {
  async getAnnouncements(userId?: string): Promise<Announcement[]> {
    if (!isSupabaseConfigured()) return MOCK_ANNOUNCEMENTS

    try {
      const { data, error } = await supabase
        .from('announcements')
        .select(`
          *,
          author:profiles(*)
        `)
        .eq('is_published', true)
        .order('published_at', { ascending: false })

      if (error || !data || data.length === 0) return MOCK_ANNOUNCEMENTS

      let readSet = new Set<string>()
      if (userId) {
        const { data: reads } = await supabase
          .from('announcement_reads')
          .select('announcement_id')
          .eq('user_id', userId)

        if (reads) {
          (reads as any[]).forEach((r) => readSet.add(r.announcement_id))
        }
      }

      return (data as any[]).map((a: any) => ({
        id: a.id,
        title: a.title,
        content: a.description,
        category: a.category,
        priority: a.priority,
        department_id: a.department_id || undefined,
        author_id: a.created_by || '',
        published_at: a.published_at,
        expires_at: a.expiry_date || undefined,
        attachment_url: a.attachment_url || undefined,
        author: a.author,
        is_read: userId ? readSet.has(a.id) : false,
      }))
    } catch {
      return MOCK_ANNOUNCEMENTS
    }
  },

  async markAsRead(announcementId: string, userId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await (supabase
        .from('announcement_reads') as any)
        .upsert({
          announcement_id: announcementId,
          user_id: userId,
          read_at: new Date().toISOString(),
        })

      return !error
    } catch {
      return false
    }
  },
}
