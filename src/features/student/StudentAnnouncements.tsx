import { useState } from 'react'
import { Megaphone, Search, Filter, Calendar, Pin, CheckCircle2 } from 'lucide-react'
import { MOCK_ANNOUNCEMENTS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentAnnouncements() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [announcements, setAnnouncements] = useState(MOCK_ANNOUNCEMENTS)

  const categories = ['all', 'academic', 'placement', 'event', 'urgent', 'general']

  const filtered = announcements.filter((item) => {
    const matchCat = selectedCategory === 'all' || item.category === selectedCategory
    const matchSearch = item.title.toLowerCase().includes(search.toLowerCase()) || item.content.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const markAsRead = (id: string) => {
    setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a))
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Campus Announcements</h1>
          <p className="text-xs text-slate-500 mt-1">Official circulars, departmental updates, and academic notifications</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search circulars..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-slate-400 text-xs">
            No announcements found matching your criteria.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => markAsRead(item.id)}
              className={`bg-white p-5 rounded-2xl border transition-all duration-200 space-y-3 hover:shadow-sm cursor-pointer ${
                item.priority === 'urgent'
                  ? 'border-rose-200 bg-rose-50/20'
                  : item.is_pinned
                  ? 'border-indigo-200 bg-indigo-50/15'
                  : 'border-slate-200/80'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2">
                  {item.is_pinned && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700">
                      <Pin className="w-2.5 h-2.5" /> Pinned
                    </span>
                  )}
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                    item.priority === 'urgent'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    {item.category}
                  </span>
                  {!item.is_read && (
                    <span className="w-2 h-2 rounded-full bg-indigo-600" title="Unread" />
                  )}
                </div>

                <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{formatDate(item.created_at || item.published_at || new Date().toISOString())}</span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed whitespace-pre-line">{item.content}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                <span>Published by: <strong className="text-slate-600">{item.author?.name ?? 'Dean of Academic Affairs'}</strong></span>
                {item.is_read && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-medium text-[10px]">
                    <CheckCircle2 className="w-3 h-3" /> Read
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
