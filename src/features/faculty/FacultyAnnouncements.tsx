import { useState } from 'react'
import { Megaphone, Plus, Search, Calendar, Pin, Trash2, Edit3, X, CheckCircle2 } from 'lucide-react'
import { MOCK_ANNOUNCEMENTS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function FacultyAnnouncements() {
  const [activeTab, setActiveTab] = useState<'published' | 'drafts' | 'scheduled'>('published')
  const [announcements, setAnnouncements] = useState(MOCK_ANNOUNCEMENTS)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('academic')
  const [targetAudience, setTargetAudience] = useState('My Classes (CSE Sem 6)')
  const [content, setContent] = useState('')
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal')
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !content) return

    const newAnn: any = {
      id: `ann-${Date.now()}`,
      title,
      content,
      category: category,
      priority: priority === 'urgent' ? 'urgent' : 'medium',
      target_role: 'all',
      author_id: 'faculty-1',
      published_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      is_read: false,
      is_pinned: false,
      author: {
        id: 'faculty-1',
        name: 'Dr. Priya Nair',
        role: 'faculty',
        email: 'faculty@campusai.demo',
        created_at: new Date().toISOString()
      }
    }

    setAnnouncements([newAnn, ...announcements])
    setShowCreateModal(false)
    setTitle('')
    setContent('')
    setSuccessMsg('Announcement successfully published to students!')
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  const handleDelete = (id: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id))
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Faculty Announcements</h1>
          <p className="text-xs text-slate-500 mt-1">Broadcast class notifications, lab exam schedules, and academic updates</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-600/20"
        >
          <Plus className="w-4 h-4" />
          + Create Announcement
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex bg-slate-200/70 p-1 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('published')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'published' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Published Notices ({announcements.length})
        </button>
        <button
          onClick={() => setActiveTab('drafts')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'drafts' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Drafts (2)
        </button>
        <button
          onClick={() => setActiveTab('scheduled')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'scheduled' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Scheduled (1)
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {activeTab === 'published' ? (
          announcements.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                    item.priority === 'urgent' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {item.category}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">• Target: All Enrolled Students</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">{formatDate(item.published_at || item.created_at || new Date().toISOString())}</span>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.content}</p>
              </div>
            </div>
          ))
        ) : activeTab === 'drafts' ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 space-y-2">
            <h3 className="text-sm font-bold text-slate-800">Draft: Mid-Term Revision Guide</h3>
            <p className="text-xs text-slate-500">Drafted on yesterday at 4:15 PM · Target: Section B</p>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 space-y-2">
            <h3 className="text-sm font-bold text-slate-800">Scheduled: Lab Exam Guidelines</h3>
            <p className="text-xs text-slate-500">Scheduled to publish on Monday, 9:00 AM</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Create New Announcement</h3>
              <button onClick={() => setShowCreateModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Announcement Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Schedule for Machine Learning Project Presentations"
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="academic">Academic</option>
                    <option value="general">General</option>
                    <option value="event">Event</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target Classes</label>
                  <select
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="all">All Enrolled Students</option>
                    <option value="sec-a">CSE Semester 6 - Section A</option>
                    <option value="sec-b">CSE Semester 6 - Section B</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Notice Content</label>
                <textarea
                  rows={4}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write announcement details..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="urgent"
                  checked={priority === 'urgent'}
                  onChange={(e) => setPriority(e.target.checked ? 'urgent' : 'normal')}
                  className="rounded text-emerald-600"
                />
                <label htmlFor="urgent" className="text-xs font-medium text-slate-700">Mark as High Priority / Urgent</label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-600/20"
                >
                  Publish Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
