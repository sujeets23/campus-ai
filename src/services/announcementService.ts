import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { auditService } from './auditService'
import { MOCK_ANNOUNCEMENTS } from '@/lib/mockData'
import type { Announcement, AnnouncementCategory, AnnouncementPriority } from '@/types'

export interface AnnouncementPayload {
  title: string
  content: string
  category: AnnouncementCategory
  priority: AnnouncementPriority
  author_id?: string
  department_id?: string
  course_id?: string
  semester_id?: string
  section_id?: string
  target_role?: string
  target_audience?: string[]
  status?: 'draft' | 'scheduled' | 'published' | 'expired' | 'archived'
  published_at?: string
  expires_at?: string
  attachment_url?: string
}

export const announcementService = {
  async getAnnouncements(userId?: string, statusFilter = 'published'): Promise<Announcement[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_ANNOUNCEMENTS
    }

    try {
      let query = supabase
        .from('announcements')
        .select(`
          *,
          author:profiles(*)
        `)
        .order('published_at', { ascending: false })

      if (statusFilter === 'published') {
        query = query.eq('is_published', true)
      }

      const { data, error } = await query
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

  async createAnnouncement(data: AnnouncementPayload): Promise<Announcement | null> {
    if (!isSupabaseConfigured()) {
      const newA: Announcement = {
        id: 'ann-' + Date.now(),
        title: data.title,
        content: data.content,
        category: data.category,
        priority: data.priority,
        author_id: data.author_id || '',
        published_at: data.published_at || new Date().toISOString(),
        attachment_url: data.attachment_url,
        department_id: data.department_id,
        target_role: data.target_role,
      }
      MOCK_ANNOUNCEMENTS.unshift(newA)
      await auditService.log('ANNOUNCEMENT_CREATED', 'announcements', newA.id, { title: data.title, category: data.category })
      return newA
    }

    try {
      const isPub = data.status !== 'draft' && data.status !== 'scheduled'

      const { data: inserted, error } = await (supabase
        .from('announcements') as any)
        .insert({
          title: data.title,
          description: data.content,
          category: data.category,
          priority: data.priority,
          department_id: data.department_id || null,
          created_by: data.author_id || null,
          attachment_url: data.attachment_url || null,
          is_published: isPub,
          published_at: data.published_at || new Date().toISOString(),
          expiry_date: data.expires_at || null,
        })
        .select(`
          *,
          author:profiles(*)
        `)
        .single()

      if (error || !inserted) return null

      await auditService.log('ANNOUNCEMENT_CREATED', 'announcements', inserted.id, {
        title: data.title,
        priority: data.priority,
        is_published: isPub,
      })

      return {
        id: inserted.id,
        title: inserted.title,
        content: inserted.description,
        category: inserted.category,
        priority: inserted.priority,
        department_id: inserted.department_id || undefined,
        author_id: inserted.created_by || '',
        published_at: inserted.published_at,
        expires_at: inserted.expiry_date || undefined,
        attachment_url: inserted.attachment_url || undefined,
        author: inserted.author,
      }
    } catch {
      return null
    }
  },

  async deleteAnnouncement(id: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    const { error } = await supabase.from('announcements').delete().eq('id', id)
    if (!error) {
      await auditService.log('ANNOUNCEMENT_DELETED', 'announcements', id)
    }
    return !error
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
