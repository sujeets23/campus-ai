import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_CONVERSATIONS, MOCK_MESSAGES } from '@/lib/mockData'
import type { Conversation, Message } from '@/types'

export const messageService = {
  async getConversations(userId: string): Promise<Conversation[]> {
    if (!isSupabaseConfigured()) return MOCK_CONVERSATIONS

    try {
      const { data, error } = await (supabase
        .from('conversation_participants') as any)
        .select(`
          conversation_id,
          conversation:conversations(
            id,
            type,
            name,
            created_at,
            participants:conversation_participants(
              user_id,
              profile:profiles(*)
            )
          )
        `)
        .eq('user_id', userId)

      if (error || !data || data.length === 0) return MOCK_CONVERSATIONS

      return (data as any[]).map((d: any) => {
        const conv = d.conversation
        const participants = (conv?.participants || []).map((p: any) => ({
          user_id: p.user_id,
          conversation_id: conv.id,
          joined_at: new Date().toISOString(),
          profile: p.profile ? {
            id: p.profile.id,
            name: p.profile.full_name,
            email: p.profile.email,
            role: p.profile.role,
            avatar_url: p.profile.avatar_url,
            created_at: p.profile.created_at,
          } : {
            id: p.user_id,
            name: 'User',
            email: '',
            role: 'student',
            created_at: new Date().toISOString(),
          },
        }))

        return {
          id: conv.id,
          type: conv.type as any,
          name: conv.name || undefined,
          participants,
          unread_count: 0,
          created_at: conv.created_at,
        }
      })
    } catch {
      return MOCK_CONVERSATIONS
    }
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_MESSAGES[conversationId] || []
    }

    try {
      const { data, error } = await (supabase
        .from('messages') as any)
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(*)
        `)
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      if (error || !data || data.length === 0) {
        return MOCK_MESSAGES[conversationId] || []
      }

      return (data as any[]).map((m: any) => ({
        id: m.id,
        conversation_id: m.conversation_id,
        sender_id: m.sender_id,
        content: m.content,
        attachment_url: m.attachment_url || undefined,
        created_at: m.created_at,
        read_at: m.read_at || undefined,
        sender: m.sender ? {
          id: m.sender.id,
          name: m.sender.full_name,
          email: m.sender.email,
          role: m.sender.role,
          avatar_url: m.sender.avatar_url,
          created_at: m.sender.created_at,
        } : undefined,
      }))
    } catch {
      return MOCK_MESSAGES[conversationId] || []
    }
  },

  async sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
    attachmentUrl?: string
  ): Promise<Message | null> {
    if (!isSupabaseConfigured()) {
      return {
        id: `msg-${Date.now()}`,
        conversation_id: conversationId,
        sender_id: senderId,
        content,
        attachment_url: attachmentUrl,
        created_at: new Date().toISOString(),
      }
    }

    try {
      const { data, error } = await (supabase
        .from('messages') as any)
        .insert({
          conversation_id: conversationId,
          sender_id: senderId,
          content,
          attachment_url: attachmentUrl || null,
        })
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(*)
        `)
        .single()

      if (error || !data) return null
      const row: any = data

      return {
        id: row.id,
        conversation_id: row.conversation_id,
        sender_id: row.sender_id,
        content: row.content,
        attachment_url: row.attachment_url || undefined,
        created_at: row.created_at,
        read_at: row.read_at || undefined,
        sender: row.sender ? {
          id: row.sender.id,
          name: row.sender.full_name,
          email: row.sender.email,
          role: row.sender.role,
          avatar_url: row.sender.avatar_url,
          created_at: row.sender.created_at,
        } : undefined,
      }
    } catch {
      return null
    }
  },

  /**
   * Subscribes to Supabase Realtime channel for incoming messages in a conversation.
   */
  subscribeToMessages(conversationId: string, onNewMessage: (msg: Message) => void) {
    if (!isSupabaseConfigured()) return { unsubscribe: () => {} }

    const channel = supabase
      .channel(`chat:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        async (payload) => {
          const newRow = payload.new as any
          const { data: profile } = await (supabase
            .from('profiles') as any)
            .select('*')
            .eq('user_id', newRow.sender_id)
            .maybeSingle()

          const p: any = profile
          onNewMessage({
            id: newRow.id,
            conversation_id: newRow.conversation_id,
            sender_id: newRow.sender_id,
            content: newRow.content,
            attachment_url: newRow.attachment_url || undefined,
            created_at: newRow.created_at,
            read_at: newRow.read_at || undefined,
            sender: p ? {
              id: p.id,
              name: p.full_name,
              email: p.email,
              role: p.role,
              avatar_url: p.avatar_url,
              created_at: p.created_at,
            } : undefined,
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
