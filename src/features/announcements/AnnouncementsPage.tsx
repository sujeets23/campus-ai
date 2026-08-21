import { useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, formatDate, truncate } from '@/lib/utils'
import {
  Megaphone,
  Search,
  AlertTriangle,
  BookOpen,
  Briefcase,
  Calendar,
  Bell,
  Filter,
  Plus,
  X,
  Loader2,
} from 'lucide-react'
import {
  useAnnouncements,
  useMarkAnnouncementRead,
  useCreateAnnouncement,
} from '@/hooks/useCampusData'
import type { AnnouncementCategory, AnnouncementPriority } from '@/types'

const CATEGORY_CONFIG: Record<
  AnnouncementCategory,
  { label: string; icon: React.ElementType; color: string }
> = {
  academic: { label: 'Academic', icon: BookOpen, color: 'bg-blue-50 text-blue-700 border-blue-200' },
  examination: {
    label: 'Examination',
    icon: BookOpen,
    color: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  placement: {
    label: 'Placement',
    icon: Briefcase,
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  events: { label: 'Events', icon: Calendar, color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  general: { label: 'General', icon: Bell, color: 'bg-gray-50 text-gray-700 border-gray-200' },
  emergency: {
    label: 'Emergency',
    icon: AlertTriangle,
    color: 'bg-red-50 text-red-700 border-red-200',
  },
}

const PRIORITY_CONFIG: Record<AnnouncementPriority, string> = {
  low: 'bg-gray-100 text-gray-500',
  medium: 'bg-blue-50 text-blue-600',
  high: 'bg-amber-50 text-amber-600',
  urgent: 'bg-red-50 text-red-600',
}

export function AnnouncementsPage() {
  const { user } = useAuth()
  const role = user?.profile?.role || 'student'
  const isStaff = role === 'faculty' || role === 'admin' || role === 'placement_officer'

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<AnnouncementCategory | 'all'>('all')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // Creation State
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [newCategory, setNewCategory] = useState<AnnouncementCategory>('general')
  const [newPriority, setNewPriority] = useState<AnnouncementPriority>('medium')

  const { data: announcements = [] } = useAnnouncements(user?.profile?.id)
  const markReadMutation = useMarkAnnouncementRead()
  const createMutation = useCreateAnnouncement()

  const filtered = announcements.filter((ann) => {
    const matchSearch =
      ann.title.toLowerCase().includes(search.toLowerCase()) ||
      ann.content.toLowerCase().includes(search.toLowerCase())
    const matchCat = categoryFilter === 'all' || ann.category === categoryFilter
    return matchSearch && matchCat
  })

  const categories: AnnouncementCategory[] = [
    'academic',
    'examination',
    'placement',
    'events',
    'general',
    'emergency',
  ]

  const handleToggleExpand = (id: string, isRead?: boolean) => {
    if (expanded === id) {
      setExpanded(null)
    } else {
      setExpanded(id)
      if (!isRead && user?.profile?.id) {
        markReadMutation.mutate({ announcementId: id, userId: user.profile.id })
      }
    }
  }

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newContent) return

    await createMutation.mutateAsync({
      title: newTitle,
      content: newContent,
      category: newCategory,
      priority: newPriority,
      author_id: user?.profile?.id,
    })

    setIsCreateModalOpen(false)
    setNewTitle('')
    setNewContent('')
    setNewCategory('general')
    setNewPriority('medium')
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campus Announcements & Circulars</h1>
          <p className="text-sm text-gray-500 mt-1">
            Official department notices, examination circulars, and institutional updates
          </p>
        </div>

        {isStaff && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            New Announcement
          </button>
        )}
      </div>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search announcements..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <button
            onClick={() => setCategoryFilter('all')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium flex-shrink-0 transition-all',
              categoryFilter === 'all'
                ? 'bg-gray-900 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            All
          </button>
          {categories.map((cat) => {
            const config = CATEGORY_CONFIG[cat]
            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border flex-shrink-0 transition-all',
                  categoryFilter === cat
                    ? config.color
                    : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                )}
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
            const catConfig = CATEGORY_CONFIG[ann.category] || CATEGORY_CONFIG.general
            const isExpanded = expanded === ann.id
            const CategoryIcon = catConfig.icon

            return (
              <div
                key={ann.id}
                className={cn(
                  'bg-white rounded-xl border transition-all hover:shadow-sm cursor-pointer',
                  !ann.is_read ? 'border-indigo-200 bg-indigo-50/20' : 'border-gray-100 opacity-90'
                )}
                onClick={() => handleToggleExpand(ann.id, ann.is_read)}
              >
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    {!ann.is_read && (
                      <div className="w-2 h-2 bg-indigo-600 rounded-full mt-2 flex-shrink-0" />
                    )}
                    <div className={cn('flex-1', ann.is_read && 'pl-5')}>
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border',
                              catConfig.color
                            )}
                          >
                            <CategoryIcon className="w-3 h-3" />
                            {catConfig.label}
                          </span>
                          <span
                            className={cn(
                              'text-xs font-medium px-2 py-0.5 rounded-full capitalize',
                              PRIORITY_CONFIG[ann.priority]
                            )}
                          >
                            {ann.priority}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">{formatDate(ann.published_at || ann.created_at || new Date().toISOString())}</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 mt-2">{ann.title}</p>
                      {!isExpanded ? (
                        <p className="text-sm text-gray-600 mt-1">
                          {truncate(ann.content.replace(/[#*]/g, ''), 120)}
                        </p>
                      ) : (
                        <div className="mt-2 prose prose-sm max-w-none text-gray-700">
                          {ann.content.split('\n').map((line, i) => (
                            <p key={i} className="text-sm text-gray-700 mb-1">
                              {line}
                            </p>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-gray-400">
                          By {ann.author?.name || 'College Administration'}
                        </p>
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

      {/* CREATE ANNOUNCEMENT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Publish New Announcement</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAnnouncement} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Schedule for Mid-Term Practical Exams"
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as AnnouncementCategory)}
                    className="w-full px-3 py-2 border rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="academic">Academic</option>
                    <option value="examination">Examination</option>
                    <option value="placement">Placement</option>
                    <option value="events">Events</option>
                    <option value="general">General</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as AnnouncementPriority)}
                    className="w-full px-3 py-2 border rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Detailed Content *</label>
                <textarea
                  rows={4}
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Type the announcement announcement details, instructions, dates, and contacts..."
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border rounded-xl text-gray-600 hover:bg-gray-50 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  {createMutation.isPending ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Publishing...</>
                  ) : (
                    'Publish Notice'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
