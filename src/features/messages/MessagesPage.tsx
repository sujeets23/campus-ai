import { useState, useEffect } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { formatTime, getInitials } from '@/lib/utils'
import { MessageSquare, Send, Paperclip, Search, MoreVertical, Phone, Video } from 'lucide-react'
import { useConversations, useMessages } from '@/hooks/useCampusData'
import { messageService } from '@/services/messageService'
import { useQueryClient } from '@tanstack/react-query'

export function MessagesPage() {
  const { user } = useAuth()
  const currentProfileId = user?.profile?.id || 'profile-student-1'
  const queryClient = useQueryClient()

  const { data: conversations = [] } = useConversations(currentProfileId)
  const [activeConvId, setActiveConvId] = useState<string>('conv-1')

  useEffect(() => {
    if (conversations.length > 0 && !activeConvId) {
      setActiveConvId(conversations[0].id)
    }
  }, [conversations, activeConvId])

  const { data: messages = [] } = useMessages(activeConvId)
  const [inputText, setInputText] = useState('')
  const [search, setSearch] = useState('')

  // Supabase Realtime subscription for incoming messages
  useEffect(() => {
    if (!activeConvId) return

    const sub = messageService.subscribeToMessages(activeConvId, () => {
      queryClient.invalidateQueries({ queryKey: ['messages', activeConvId] })
      queryClient.invalidateQueries({ queryKey: ['conversations', currentProfileId] })
    })

    return () => {
      sub.unsubscribe()
    }
  }, [activeConvId, currentProfileId, queryClient])

  const activeConv = conversations.find((c) => c.id === activeConvId)
  const otherParticipant = activeConv?.participants.find((p) => p.user_id !== currentProfileId)?.profile

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim()) return

    const text = inputText.trim()
    setInputText('')

    await messageService.sendMessage(activeConvId, currentProfileId, text)
    queryClient.invalidateQueries({ queryKey: ['messages', activeConvId] })
  }

  const filteredConversations = conversations.filter((c) => {
    const other = c.participants.find((p) => p.user_id !== currentProfileId)?.profile
    return other?.name.toLowerCase().includes(search.toLowerCase())
  })

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto h-[calc(100vh-5rem)] flex flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-indigo-600" />
          Campus Messages
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">Communicate directly with faculty, mentors, and class groups</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex-1 flex overflow-hidden">
        {/* Left conversations list */}
        <div className="w-full sm:w-80 border-r border-gray-100 flex flex-col bg-gray-50/50">
          <div className="p-3.5 border-b border-gray-100 bg-white">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chats..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-gray-50 custom-scrollbar">
            {filteredConversations.map((conv) => {
              const other = conv.participants.find((p) => p.user_id !== currentProfileId)?.profile
              const isSelected = conv.id === activeConvId
              const lastMsg = conv.last_message

              return (
                <button
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full p-4 flex items-start gap-3 text-left transition-all ${
                    isSelected ? 'bg-indigo-50/80 border-l-4 border-indigo-600' : 'hover:bg-gray-100/60'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {getInitials(other?.name || 'User')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-gray-900 text-xs truncate">{other?.name}</h4>
                      {lastMsg && (
                        <span className="text-[10px] text-gray-400">
                          {formatTime(new Date(lastMsg.created_at).toTimeString().slice(0, 5))}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 capitalize">{other?.role}</p>
                    <p className="text-xs text-gray-600 truncate mt-1">
                      {lastMsg?.content || 'Started conversation'}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right chat panel */}
        <div className="hidden sm:flex flex-1 flex-col bg-white">
          {/* Header */}
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                {getInitials(otherParticipant?.name || 'User')}
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">{otherParticipant?.name || 'Conversation'}</h3>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active Now
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-gray-400">
              <button className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
                <Phone className="w-4 h-4 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
                <Video className="w-4 h-4 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
                <MoreVertical className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Messages body */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 custom-scrollbar bg-slate-50/50">
            {messages.map((msg) => {
              const isMe = msg.sender_id === currentProfileId
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  {!isMe && (
                    <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-bold">
                      {getInitials(msg.sender?.name || 'U')}
                    </div>
                  )}

                  <div
                    className={`max-w-md px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      isMe
                        ? 'bg-indigo-600 text-white rounded-br-sm shadow-sm'
                        : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    <p>{msg.content}</p>
                    <span className={`block text-[9px] mt-1 text-right ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>
                      {formatTime(new Date(msg.created_at).toTimeString().slice(0, 5))}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Message input */}
          <form onSubmit={handleSend} className="p-3 border-t border-gray-100 flex items-center gap-2 bg-white">
            <button
              type="button"
              className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-colors"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input
              type="text"
              placeholder="Write a message..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 text-xs border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl transition-all shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
