import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { executeCampusAITool } from './aiTools'
import {
  Bot, Send, Sparkles, Copy, Check, RotateCcw, Trash2,
  CalendarDays, CheckSquare, ClipboardList, Briefcase, Award, ArrowRight,
  MessageSquare, User, Key
} from 'lucide-react'
import type { ChatMessage, ChatConversation } from '@/types'

const SUGGESTED_PROMPTS = [
  { icon: CalendarDays, text: "What's my next class?", label: "Next Class" },
  { icon: CheckSquare, text: "How much attendance do I have?", label: "My Attendance" },
  { icon: ClipboardList, text: "What assignments are due this week?", label: "Due Assignments" },
  { icon: Briefcase, text: "Which placement opportunities am I eligible for?", label: "Placements" },
  { icon: Award, text: "Show my latest semester result.", label: "Latest Results" },
  { icon: Sparkles, text: "Which subject has my lowest attendance?", label: "Attendance Alert" },
]

export function AIAssistant() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      role: 'assistant',
      content: `Hello **${user?.profile.name || 'Student'}**! I am **CampusAI**, your personal intelligent college companion.\n\nI have direct, secure access to your registered academic records, schedules, attendance, assignments, and placement opportunities.\n\nHow can I help you today?`,
      created_at: new Date().toISOString()
    }
  ])

  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '')
  const [showKeyModal, setShowKeyModal] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleClear = () => {
    setMessages([
      {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: `Chat cleared. What else would you like to know about your college records?`,
        created_at: new Date().toISOString()
      }
    ])
  }

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input
    if (!textToSend.trim() || isTyping) return

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: textToSend.trim(),
      created_at: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    // Simulate AI thinking and tool execution
    setTimeout(async () => {
      // 1. Tool execution against real authenticated user database
      const toolResult = executeCampusAITool(textToSend, user)

      let replyContent = ''
      if (toolResult) {
        replyContent = toolResult.summaryText
      } else if (apiKey) {
        // Direct Gemini API call if user set their key
        try {
          const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `You are CampusAI, a helpful college ERP and student assistant. Answer this query politely: "${textToSend}"`
                }]
              }]
            })
          })
          const data = await resp.json()
          replyContent = data.candidates?.[0]?.content?.parts?.[0]?.text || "I processed your request, but received an empty response."
        } catch (err) {
          replyContent = `I encountered an issue contacting the AI engine. However, you can ask me anything about your **Attendance**, **Schedule**, **Assignments**, **Results**, or **Placement eligibility**!`
        }
      } else {
        replyContent = `I am your **CampusAI** assistant! You can ask me specific questions regarding your college life, such as:\n\n- *"What's my next class?"*\n- *"What is my attendance in DBMS?"*\n- *"Which companies am I eligible for?"*\n- *"Show my results and SGPA"*\n- *"What assignments are due?"*\n\n_(Tip: You can also connect your custom Gemini API Key via the key icon for open-ended queries!)_`
      }

      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          role: 'assistant',
          content: replyContent,
          created_at: new Date().toISOString()
        }
      ])
      setIsTyping(false)
    }, 600)
  }

  const saveApiKey = (k: string) => {
    setApiKey(k)
    localStorage.setItem('gemini_api_key', k)
    setShowKeyModal(false)
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto h-[calc(100vh-5rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              CampusAI Companion
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Connected to Student Records
              </span>
            </h1>
            <p className="text-xs text-gray-500">Intelligent college assistant powered by authenticated tools</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowKeyModal(true)}
            className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              apiKey
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
            title="Configure Gemini API Key"
          >
            <Key className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{apiKey ? 'Gemini Key Active' : 'Set Gemini Key'}</span>
          </button>

          <button
            onClick={handleClear}
            className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
            title="Clear Chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto py-6 space-y-6 custom-scrollbar">
        {messages.map(msg => {
          const isUser = msg.role === 'user'
          return (
            <div
              key={msg.id}
              className={`flex gap-3 sm:gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-2xl px-5 py-4 rounded-2xl shadow-xs transition-all group ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                }`}
              >
                <div className="text-xs sm:text-sm leading-relaxed space-y-2 whitespace-pre-wrap font-sans">
                  {msg.content.split('\n').map((line, idx) => {
                    // Simple bold & heading formatting
                    if (line.startsWith('### ')) {
                      return <h4 key={idx} className="font-bold text-base mt-2 text-indigo-900">{line.replace('### ', '')}</h4>
                    }
                    if (line.startsWith('- ')) {
                      return (
                        <div key={idx} className="flex items-start gap-2 pl-2">
                          <span className="text-indigo-500 mt-1">•</span>
                          <span>{line.replace('- ', '')}</span>
                        </div>
                      )
                    }
                    return <p key={idx}>{line}</p>
                  })}
                </div>

                {!isUser && (
                  <div className="flex items-center justify-end gap-2 pt-2 mt-2 border-t border-gray-50 text-gray-400">
                    <button
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="p-1 hover:text-gray-700 text-xs flex items-center gap-1 transition-colors"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-[10px] text-emerald-600 font-medium">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span className="text-[10px]">Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center flex-shrink-0 font-bold text-xs shadow-sm mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          )
        })}

        {isTyping && (
          <div className="flex gap-3 items-center">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-gray-100 px-4 py-3 rounded-2xl flex items-center gap-1.5 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts carousel */}
      <div className="py-2">
        <div className="flex gap-2 overflow-x-auto pb-1.5 custom-scrollbar">
          {SUGGESTED_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt.text)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-gray-700 hover:border-indigo-500 hover:text-indigo-600 text-xs font-medium whitespace-nowrap shadow-2xs transition-all hover:shadow-xs"
            >
              <prompt.icon className="w-3.5 h-3.5 text-indigo-600" />
              <span>{prompt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Message input */}
      <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="pt-2 flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CampusAI about your classes, attendance, marks, placements..."
            className="w-full px-4 py-3.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 pr-12"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl transition-all shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Gemini API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Key className="w-5 h-5 text-indigo-600" />
                Gemini API Key Configuration
              </h3>
              <button onClick={() => setShowKeyModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              You can optionally connect your Gemini API key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-indigo-600 underline font-medium">Google AI Studio</a> for arbitrary conversational questions in addition to institutional tool queries.
            </p>

            <div>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => saveApiKey(apiKey)}
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
              >
                Save Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
