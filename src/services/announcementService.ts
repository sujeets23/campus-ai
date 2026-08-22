import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { auditService } from './auditService'
import { MOCK_ANNOUNCEMENTS } from '@/lib/mockData'
import type { Announcement, AnnouncementCategory, AnnouncementPriority, DeletedItemRecord } from '@/types'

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
  created_by?: string
}

const ANNOUNCEMENTS_KEY = 'campusai_announcements_cache'

function getLocalAnnouncements(): Announcement[] {
  try {
    const saved = localStorage.getItem(ANNOUNCEMENTS_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return MOCK_ANNOUNCEMENTS.map((a) => ({ ...a, is_deleted: false }))
}

function saveLocalAnnouncements(items: Announcement[]) {
  try {
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(items))
  } catch {}
}

export const announcementService = {
  /**
   * Fetches active (non-deleted) announcements
   */
  async getAnnouncements(categoryFilter?: string, statusFilter = 'published'): Promise<Announcement[]> {
    const local = getLocalAnnouncements().filter((a) => !a.is_deleted)
    let filtered = local
    if (categoryFilter && categoryFilter !== 'all') {
      filtered = local.filter((a) => a.category === categoryFilter)
    }

    if (!isSupabaseConfigured()) {
      return filtered
    }

    try {
      let query = supabase
        .from('announcements')
        .select(`
          *,
          author:profiles(*)
        `)
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('published_at', { ascending: false })

      if (categoryFilter && categoryFilter !== 'all') {
        query = query.eq('category', categoryFilter)
      }

      const { data, error } = await query
      if (error) return filtered

      return (data || []).map((a: any) => ({
        id: a.id,
        title: a.title,
        content: a.content || a.description || '',
        category: a.category,
        priority: a.priority || 'medium',
        department_id: a.department_id || undefined,
        author_id: a.author_id || a.created_by || '',
        published_at: a.published_at || a.created_at,
        expires_at: a.expires_at || a.expiry_date || undefined,
        attachment_url: a.attachment_url || undefined,
        author: a.author,
        is_read: false,
        is_deleted: Boolean(a.is_deleted),
        deleted_at: a.deleted_at,
        deleted_by: a.deleted_by,
      }))
    } catch {
      return filtered
    }
  },

  /**
   * Fetches soft-deleted announcements for Recycle Bin
   */
  async getDeletedAnnouncements(): Promise<DeletedItemRecord[]> {
    const localDeleted = getLocalAnnouncements()
      .filter((a) => a.is_deleted)
      .map((a) => ({
        id: a.id,
        title: a.title,
        module: 'Announcements',
        deleted_at: a.deleted_at || new Date().toISOString(),
        deleted_by: a.deleted_by,
        deleted_by_name: a.author?.name || 'Administrator',
        metadata: { Category: a.category, Priority: a.priority },
        originalItem: a,
      }))

    if (!isSupabaseConfigured()) {
      return localDeleted
    }

    try {
      const { data, error } = await supabase
        .from('announcements')
        .select(`
          *,
          author:profiles(*)
        `)
        .eq('is_deleted', true)
        .order('deleted_at', { ascending: false })

      if (error) return localDeleted

      return (data || []).map((a: any) => ({
        id: a.id,
        title: a.title,
        module: 'Announcements',
        deleted_at: a.deleted_at || a.created_at,
        deleted_by: a.deleted_by,
        deleted_by_name: a.author?.name || 'Administrator',
        metadata: { Category: a.category, Priority: a.priority },
        originalItem: a,
      }))
    } catch {
      return localDeleted
    }
  },

  async createAnnouncement(data: AnnouncementPayload): Promise<Announcement | null> {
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
      is_deleted: false,
    }

    const local = getLocalAnnouncements()
    saveLocalAnnouncements([newA, ...local])

    if (!isSupabaseConfigured()) {
      await auditService.log('ANNOUNCEMENT_CREATED', 'announcements', newA.id, { title: data.title, category: data.category })
      return newA
    }

    try {
      const isPub = data.status !== 'draft' && data.status !== 'scheduled'

      const { data: inserted, error } = await (supabase
        .from('announcements') as any)
        .insert({
          title: data.title,
          content: data.content,
          description: data.content,
          category: data.category,
          priority: data.priority,
          department_id: data.department_id || null,
          author_id: data.author_id || null,
          created_by: data.author_id || null,
          attachment_url: data.attachment_url || null,
          is_published: isPub,
          published_at: data.published_at || new Date().toISOString(),
          expires_at: data.expires_at || null,
          is_deleted: false,
        })
        .select(`
          *,
          author:profiles(*)
        `)
        .single()

      if (!error && inserted) {
        await auditService.log('ANNOUNCEMENT_CREATED', 'announcements', inserted.id, {
          title: data.title,
          priority: data.priority,
        })
        return {
          id: inserted.id,
          title: inserted.title,
          content: inserted.content || inserted.description || '',
          category: inserted.category,
          priority: inserted.priority,
          department_id: inserted.department_id || undefined,
          author_id: inserted.author_id || inserted.created_by || '',
          published_at: inserted.published_at,
          expires_at: inserted.expires_at || undefined,
          attachment_url: inserted.attachment_url || undefined,
          author: inserted.author,
          is_deleted: false,
        }
      }
      return newA
    } catch {
      return newA
    }
  },

  /**
   * Soft deletes an announcement (moves to Recycle Bin)
   */
  async softDeleteAnnouncement(id: string, userId?: string, userName?: string): Promise<boolean> {
    const local = getLocalAnnouncements()
    const updated = local.map((a) =>
      a.id === id
        ? {
            ...a,
            is_deleted: true,
            deleted_at: new Date().toISOString(),
            deleted_by: userId,
            deleted_by_name: userName,
          }
        : a
    )
    saveLocalAnnouncements(updated)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('announcements') as any)
          .update({
            is_deleted: true,
            deleted_at: new Date().toISOString(),
            deleted_by: userId || null,
          })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  /**
   * Restores a soft-deleted announcement
   */
  async restoreAnnouncement(id: string): Promise<boolean> {
    const local = getLocalAnnouncements()
    const updated = local.map((a) =>
      a.id === id ? { ...a, is_deleted: false, deleted_at: null, deleted_by: null } : a
    )
    saveLocalAnnouncements(updated)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('announcements') as any)
          .update({
            is_deleted: false,
            deleted_at: null,
            deleted_by: null,
          })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  /**
   * Hard-deletes an announcement permanently
   */
  async permanentDeleteAnnouncement(id: string): Promise<boolean> {
    const local = getLocalAnnouncements().filter((a) => a.id !== id)
    saveLocalAnnouncements(local)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('announcements').delete().eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async markAsRead(announcementId: string, userId?: string): Promise<boolean> {
    return true
  },
}
