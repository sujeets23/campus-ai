import { useState } from 'react'
import { Megaphone, Search, Filter, Calendar, Pin, CheckCircle2 } from 'lucide-react'
import { MOCK_ANNOUNCEMENTS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentAnnouncements() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [announcements, setAnnouncements] = useState(MOCK_ANNOUNCEMENTS)

  const categories = ['all', 'academic', 'examination', 'placement', 'emergency', 'general']

  const filtered = announcements.filter((item) => {
    const matchCat = selectedCategory === 'all' || item.category === selectedCategory
    const matchSearch = item.title.toLowerCase().includes(search.toLowerCase()) || item.content.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const markAsRead = (id: string) => {
    setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a))
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Institutional Circulars & Notices</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Official circulars, examination timetables, departmental updates, and urgent alerts</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bento-card p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search circulars..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-xl focus:outline-none focus:border-[var(--text-primary)] text-[var(--text-primary)]"
          />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-black text-white dark:bg-white dark:text-black font-bold shadow-sm'
                  : 'bg-[var(--bg-card-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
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
          <div className="bento-card p-12 text-center text-[var(--text-muted)] text-xs">
            No announcements found matching your criteria.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => markAsRead(item.id)}
              className="bento-card p-5 sm:p-6 space-y-3 cursor-pointer hover:border-[var(--border-strong)] transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="mono-pill text-[10px]">
                    {item.category}
                  </span>
                  {!item.is_read && (
                    <span className="w-2 h-2 rounded-full bg-[var(--text-primary)]" title="Unread" />
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-[var(--text-muted)] text-[11px] font-mono">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{formatDate(item.published_at || item.created_at || new Date().toISOString())}</span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] leading-snug">{item.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed whitespace-pre-line">{item.content}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                <span>Issued by: <strong className="text-[var(--text-primary)]">{item.author?.name ?? 'Principal Administrator'}</strong></span>
                {item.is_read && (
                  <span className="inline-flex items-center gap-1 text-[var(--text-muted)] font-medium text-[10px] font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Viewed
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
