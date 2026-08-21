import { useState } from 'react'
import { MOCK_ANNOUNCEMENTS } from '@/lib/mockData'
import { cn, formatDate, truncate } from '@/lib/utils'
import { Megaphone, Search, AlertTriangle, BookOpen, Briefcase, Calendar, Bell, Filter } from 'lucide-react'
import type { AnnouncementCategory, AnnouncementPriority } from '@/types'

const CATEGORY_CONFIG: Record<AnnouncementCategory, { label: string; icon: React.ElementType; color: string }> = {
  academic: { label: 'Academic', icon: BookOpen, color: 'bg-blue-50 text-blue-700 border-blue-200' },
  examination: { label: 'Examination', icon: BookOpen, color: 'bg-purple-50 text-purple-700 border-purple-200' },
  placement: { label: 'Placement', icon: Briefcase, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  events: { label: 'Events', icon: Calendar, color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  general: { label: 'General', icon: Bell, color: 'bg-gray-50 text-gray-700 border-gray-200' },
  emergency: { label: 'Emergency', icon: AlertTriangle, color: 'bg-red-50 text-red-700 border-red-200' },
}

const PRIORITY_CONFIG: Record<AnnouncementPriority, string> = {
  low: 'bg-gray-100 text-gray-500',
  medium: 'bg-blue-50 text-blue-600',
  high: 'bg-amber-50 text-amber-600',
  urgent: 'bg-red-50 text-red-600',
}

export function AnnouncementsPage() {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<AnnouncementCategory | 'all'>('all')
  const [expanded, setExpanded] = useState<string | null>(null)

  const filtered = MOCK_ANNOUNCEMENTS.filter((ann) => {
    const matchSearch = ann.title.toLowerCase().includes(search.toLowerCase()) ||
      ann.content.toLowerCase().includes(search.toLowerCase())
    const matchCat = categoryFilter === 'all' || ann.category === categoryFilter
    return matchSearch && matchCat
  })

  const categories: AnnouncementCategory[] = ['academic', 'examination', 'placement', 'events', 'general', 'emergency']

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
        <p className="text-sm text-gray-500 mt-1">Stay updated with college news and alerts</p>
      </div>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search announcements..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <button
            onClick={() => setCategoryFilter('all')}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium flex-shrink-0 transition-all', categoryFilter === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}
          >
            All
          </button>
          {categories.map((cat) => {
            const config = CATEGORY_CONFIG[cat]
            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border flex-shrink-0 transition-all', categoryFilter === cat ? config.color : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300')}
              >
                {config.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Announcements list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <Megaphone className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="font-semibold text-gray-600">No announcements found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((ann) => {
            const catConfig = CATEGORY_CONFIG[ann.category]
            const isExpanded = expanded === ann.id
            const CategoryIcon = catConfig.icon

            return (
              <div
                key={ann.id}
                className={cn(
                  'bg-white rounded-xl border transition-all hover:shadow-sm cursor-pointer',
                  !ann.is_read ? 'border-gray-200' : 'border-gray-100 opacity-80'
                )}
                onClick={() => setExpanded(isExpanded ? null : ann.id)}
              >
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    {!ann.is_read && <div className="w-2 h-2 bg-indigo-500 rounded-full mt-2 flex-shrink-0" />}
                    <div className={cn('flex-1', ann.is_read && 'pl-5')}>
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border', catConfig.color)}>
                            <CategoryIcon className="w-3 h-3" />
                            {catConfig.label}
                          </span>
                          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full capitalize', PRIORITY_CONFIG[ann.priority])}>
                            {ann.priority}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">{formatDate(ann.published_at)}</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 mt-2">{ann.title}</p>
                      {!isExpanded ? (
                        <p className="text-sm text-gray-600 mt-1">{truncate(ann.content.replace(/[#*]/g, ''), 120)}</p>
                      ) : (
                        <div className="mt-2 prose prose-sm max-w-none text-gray-700">
                          {ann.content.split('\n').map((line, i) => (
                            <p key={i} className="text-sm text-gray-700 mb-1">{line}</p>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-gray-400">By {ann.author?.name}</p>
                        <button className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
                          {isExpanded ? 'Show less' : 'Read more'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
