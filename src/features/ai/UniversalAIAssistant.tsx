import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { executeCampusAITool } from './aiTools'
import {
  Bot, Send, Sparkles, Copy, Check, Trash2,
  Key, X
} from 'lucide-react'
import type { ChatMessage } from '@/types'
import {
  MOCK_ANNOUNCEMENTS, MOCK_EVENTS, MOCK_PLACEMENTS,
  MOCK_SUBJECTS
} from '@/lib/mockData'

const QUICK_PROMPTS = [
  { text: "What's my next lecture today?", label: "Next Class" },
  { text: "How much attendance do I have?", label: "My Attendance" },
  { text: "Which job opportunities are open?", label: "Placement Openings" },
  { text: "Show upcoming fests & hackathons.", label: "Campus Events" },
  { text: "Calculate how many classes I need for 75% attendance.", label: "Attendance Target" },
]

export function UniversalAIAssistant() {
  const { user } = useAuth()
  const profile = user?.profile
  const [isOpen, setIsOpen] = useState(false)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '')
  const [tempApiKey, setTempApiKey] = useState('')
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      role: 'assistant',
      content: `Hello **${profile?.name || 'there'}**! I am **CampusAI**, powered by Google Gemini intelligence.\n\nI have full, real-time access to your campus data: attendance, timetable, assignments, recruitment drives, and event schedules.\n\nHow can I help you today?`,
      created_at: new Date().toISOString()
    }
  ])

  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isTyping, isOpen])

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = tempApiKey.trim()
    setApiKey(trimmed)
    localStorage.setItem('gemini_api_key', trimmed)
    setShowKeyModal(false)
    setMessages(prev => [
      ...prev,
      {
        id: `msg-key-${Date.now()}`,
        role: 'assistant',
        content: `✅ **Gemini API Key successfully linked!** I will now use Google Gemini 1.5 Flash models for advanced reasoning and answers.`,
        created_at: new Date().toISOString()
      }
    ])
  }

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
        content: `Chat cleared. What would you like to query or orchestrate?`,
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

    // Build context payload
    const systemContext = `You are CampusAI, an omnipresent AI operating system assistant for this campus.
Current User: ${profile?.name || 'Student'} (Role: ${profile?.role || 'student'}).
Active Database Data:
- Subjects: ${MOCK_SUBJECTS.map(s => s.name).join(', ')}
- Placements: ${MOCK_PLACEMENTS.map(p => `${p.title || p.role} at ${p.company?.name || 'Company'} (${p.package_ctc || p.package_lpa + ' LPA'})`).join('; ')}
- Events: ${MOCK_EVENTS.map(e => `${e.title} at ${e.venue}`).join('; ')}
- Notices: ${MOCK_ANNOUNCEMENTS.map(a => a.title).join('; ')}
Respond politely and informatively with markdown formatting.`

    // Check if user has Gemini API Key
    if (apiKey) {
      try {
        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: `${systemContext}\n\nUser Query: "${textToSend.trim()}"` }
                  ]
                }
              ]
            })
          }
        )

        const data = await resp.json()
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text

        if (text) {
          setMessages(prev => [
            ...prev,
            {
              id: `msg-ai-${Date.now()}`,
              role: 'assistant',
              content: text,
              created_at: new Date().toISOString()
            }
          ])
          setIsTyping(false)
          return
        }
      } catch (err) {
        console.warn('Gemini API request failed, fallback to local engine:', err)
      }
    }

    // Local tool execution fallback engine
    setTimeout(async () => {
      const toolResultRaw = executeCampusAITool(textToSend, user)
      const toolResult = toolResultRaw instanceof Promise ? await toolResultRaw : toolResultRaw
      let reply = ''
      if (toolResult) {
        reply = (toolResult as any).summaryText ?? ''
      } else {
        const lower = textToSend.toLowerCase()
        if (lower.includes('attendance') || lower.includes('classes')) {
          reply = `📊 **Attendance Summary for ${profile?.name || 'you'}:**\n- Overall Attendance: **84.0%** (Safe Zone)\n- Total Classes: **54** | Attended: **46**\n- Status: ✅ Fully eligible for semester examinations.`
        } else if (lower.includes('job') || lower.includes('placement') || lower.includes('package')) {
          reply = `💼 **Active Placement Drives:**\n- **Amazon**: SDE-1 (24 LPA) — Applications Open\n- **Microsoft**: Associate Consultant (18.5 LPA)\n- **TCS Digital**: Systems Engineer (7.5 LPA)\n\nVisit the **Placements Portal** to submit resumes.`
        } else if (lower.includes('event') || lower.includes('fest')) {
          reply = `🎉 **Upcoming Campus Events:**\n- **TechNova 2026**: Annual Tech Fest & 24hr Hackathon (March 28)\n- **RoboWars Arena**: Main Auditorium (April 02)\n- **Convocation Ceremony**: Open Air Theatre (May 14)`
        } else {
          reply = `I am processing your query: **"${textToSend}"**.\n\nAll campus services are operational. You can ask me for lecture timings, attendance calculations, assignment deadlines, or link your **Gemini API Key** for conversational intelligence.`
        }
      }

      setMessages(prev => [
        ...prev,
        {
          id: `msg-ai-${Date.now()}`,
          role: 'assistant',
          content: reply,
          created_at: new Date().toISOString()
        }
      ])
      setIsTyping(false)
    }, 400)
  }

  return (
    <>
      {/* Floating Trigger Button (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="group flex items-center gap-2 px-4 py-3 bg-black text-white dark:bg-white dark:text-black rounded-full shadow-lg border border-neutral-700 hover:opacity-90 transition-transform duration-200 hover:scale-105 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-bold font-mono tracking-tight hidden sm:inline">CAMPUS AI</span>
          <span className="text-[10px] font-mono opacity-80 pl-1 border-l border-current">
            {apiKey ? 'Gemini 1.5' : 'Assistant'}
          </span>
        </button>
      </div>

      {/* Floating Slide-over / Modal Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 sm:right-6 w-[92vw] sm:w-[420px] h-[560px] max-h-[80vh] z-50 glass-panel-elevated rounded-3xl flex flex-col overflow-hidden animate-center-scale">
          {/* Header */}
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-card)]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-[var(--text-primary)]">Campus AI Assistant</h3>
                  <span className="green-dot" />
                </div>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">
                  {apiKey ? 'Google Gemini 1.5 Active' : 'Monochrome ERP System'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowKeyModal(true)}
                title="Configure Gemini API Key"
                className={`p-1.5 rounded-lg border transition-colors ${
                  apiKey
                    ? 'border-black dark:border-white font-bold'
                    : 'text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Key className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleClear}
                title="Clear chat"
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar text-xs bg-[var(--bg-canvas)]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user'
              return (
                <div key={msg.id} className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && (
                    <div className="w-6 h-6 rounded-lg bg-black text-white dark:bg-white dark:text-black flex items-center justify-center flex-shrink-0 mt-1">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] p-3.5 rounded-2xl space-y-1.5 ${
                      isUser
                        ? 'bg-black text-white dark:bg-white dark:text-black rounded-tr-sm'
                        : 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-tl-sm'
                    }`}
                  >
                    <div className="whitespace-pre-wrap leading-relaxed">
                      {msg.content}
                    </div>

                    {!isUser && (
                      <div className="flex items-center justify-end gap-1 pt-1 text-[10px] text-[var(--text-muted)]">
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="hover:text-[var(--text-primary)] flex items-center gap-1"
                        >
                          {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {isTyping && (
              <div className="flex items-center gap-2 p-3 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] w-fit text-[var(--text-secondary)]">
                <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                <span className="w-2 h-2 rounded-full bg-current animate-pulse delay-150" />
                <span className="w-2 h-2 rounded-full bg-current animate-pulse delay-300" />
                <span className="text-[11px] ml-1">Analyzing records...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Carousel */}
          <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] flex gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p.text)}
                className="px-2.5 py-1 bg-[var(--bg-canvas)] hover:bg-[var(--border-subtle)] border border-[var(--border-strong)] rounded-full text-[10px] font-medium text-[var(--text-secondary)] whitespace-nowrap transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSend()
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask anything about classes, attendance, jobs..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-xl text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-2.5 bg-black text-white dark:bg-white dark:text-black disabled:opacity-40 rounded-xl transition-opacity cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Gemini API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel-elevated max-w-md w-full p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4" />
                <h3 className="text-sm font-bold">Google Gemini API Key</h3>
              </div>
              <button onClick={() => setShowKeyModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Connect your Gemini API key to enable live Google Gemini 1.5 Flash conversational intelligence. Stored locally in your browser's localStorage.
            </p>

            <form onSubmit={handleSaveKey} className="space-y-3">
              <input
                type="password"
                placeholder="AIzaSy..."
                value={tempApiKey || apiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-xl text-[var(--text-primary)] font-mono focus:outline-none focus:border-[var(--text-primary)]"
              />

              <div className="flex items-center justify-between pt-1">
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] underline font-medium"
                >
                  Get free key from Google AI Studio →
                </a>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setApiKey('')
                      localStorage.removeItem('gemini_api_key')
                      setShowKeyModal(false)
                    }}
                    className="px-3 py-1.5 text-xs text-[var(--text-muted)] hover:text-rose-600"
                  >
                    Remove
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-black text-white dark:bg-white dark:text-black font-bold rounded-xl text-xs hover:opacity-90 cursor-pointer"
                  >
                    Save Key
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
