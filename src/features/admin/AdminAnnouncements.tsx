import { useState } from 'react'
import { Megaphone, Plus, Trash2, Edit, Archive, CheckCircle2, X, AlertTriangle } from 'lucide-react'
import { MOCK_ANNOUNCEMENTS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState(MOCK_ANNOUNCEMENTS)
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('general')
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
      author_id: 'admin-1',
      published_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      is_read: false,
      is_pinned: true,
      author: {
        id: 'admin-1',
        name: 'Office of the Principal',
        role: 'admin',
        email: 'admin@campusai.demo',
        created_at: new Date().toISOString()
      }
    }

    setAnnouncements([newAnn, ...announcements])
    setShowModal(false)
    setTitle('')
    setContent('')
    setSuccessMsg('Campus-wide announcement broadcasted to all portals!')
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  const handleDelete = (id: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id))
    setSuccessMsg('Announcement permanently deleted.')
    setTimeout(() => setSuccessMsg(null), 3000)
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Announcement Control Center</h1>
          <p className="text-xs text-slate-500 mt-1">Master authority to broadcast, update, and revoke notices campus-wide</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-rose-600/30"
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

      <div className="space-y-3">
        {announcements.map((item) => (
          <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                  item.priority === 'urgent' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                }`}>
                  {item.category}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">Author: {item.author?.name}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">{formatDate(item.published_at || item.created_at || new Date().toISOString())}</span>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                  title="Delete announcement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.content}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Broadcast Campus Circular</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Circular Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Mandatory College Holiday Notice"
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="general">General Campus Notice</option>
                  <option value="academic">Academic Affairs</option>
                  <option value="placement">Placement Cell</option>
                  <option value="urgent">Urgent Warning</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Notice Body</label>
                <textarea
                  rows={4}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Official notification text..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="urgentNotice"
                  checked={priority === 'urgent'}
                  onChange={(e) => setPriority(e.target.checked ? 'urgent' : 'normal')}
                  className="rounded text-rose-600"
                />
                <label htmlFor="urgentNotice" className="text-xs font-medium text-slate-700">Flag as High Priority / Urgent Alert</label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-md shadow-rose-600/30"
                >
                  Broadcast Circular
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
