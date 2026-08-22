import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import type { AuditLog } from '@/types'

export const auditService = {
  async log(action: string, entityType: string, entityId?: string, metadata?: Record<string, any>): Promise<void> {
    if (!isSupabaseConfigured()) {
      console.log(`[AUDIT] Action: ${action} | Entity: ${entityType} | ID: ${entityId || 'none'}`)
      return
    }

    try {
      const { data: authData } = await supabase.auth.getUser()
      await (supabase.from('audit_logs') as any).insert({
        user_id: authData?.user?.id || null,
        action,
        entity_type: entityType,
        entity_id: entityId || null,
        metadata: metadata || {},
      })
    } catch (err) {
      console.warn('Failed to insert audit log:', err)
    }
  },

  async getLogs(limit = 100): Promise<AuditLog[]> {
    if (!isSupabaseConfigured()) {
      return [
        {
          id: 'log-1',
          action: 'FACULTY_ASSIGNMENT_CREATED',
          entity_type: 'faculty_subjects',
          entity_id: 'fac-1',
          metadata: { subject: 'Distributed Systems', section: 'A' },
          created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        },
        {
          id: 'log-2',
          action: 'STUDENT_ENROLLED',
          entity_type: 'students',
          entity_id: 'stu-1',
          metadata: { name: 'Firdaus Khan', roll_no: 'CS2022001' },
          created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        },
        {
          id: 'log-3',
          action: 'ATTENDANCE_SESSION_SAVED',
          entity_type: 'attendance',
          entity_id: 'att-1',
          metadata: { subject: 'Compiler Design', presentCount: 42 },
          created_at: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
        },
      ]
    }

    try {
      const { data, error } = await (supabase.from('audit_logs') as any)
        .select('*, user:profiles(id, name, email, role)')
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return (data || []).map((d: any) => ({
        id: d.id,
        user_id: d.user_id,
        action: d.action,
        entity_type: d.entity_type,
        entity_id: d.entity_id,
        metadata: d.metadata || {},
        created_at: d.created_at,
        user: d.user,
      }))
    } catch {
      return []
    }
  },
}
