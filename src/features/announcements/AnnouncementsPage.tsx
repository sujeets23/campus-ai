import { useState, useEffect } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, formatDate } from '@/lib/utils'
import {
  Megaphone,
  Search,
  AlertTriangle,
  BookOpen,
  Briefcase,
  Calendar,
  Bell,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react'
import { announcementService } from '@/services/announcementService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Announcement, AnnouncementCategory, AnnouncementPriority, DeletedItemRecord } from '@/types'

const CATEGORY_CONFIG: Record<
  AnnouncementCategory,
  { label: string; icon: React.ElementType }
> = {
  academic: { label: 'Academic', icon: BookOpen },
  examination: { label: 'Examination', icon: BookOpen },
  placement: { label: 'Placement', icon: Briefcase },
  events: { label: 'Events', icon: Calendar },
  general: { label: 'General', icon: Bell },
  emergency: { label: 'Emergency', icon: AlertTriangle },
}

export function AnnouncementsPage() {
  const { user } = useAuth()
  const role = user?.profile?.role || 'student'
  const isStaff = role === 'faculty' || role === 'admin' || role === 'placement_officer'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('announcements')
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [deletedAnnouncements, setDeletedAnnouncements] = useState<DeletedItemRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedPriority, setSelectedPriority] = useState<string>('all')

  // Modals & confirmation
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isConfirmPublishOpen, setIsConfirmPublishOpen] = useState(false)
  const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [newCategory, setNewCategory] = useState<AnnouncementCategory>('general')
  const [newPriority, setNewPriority] = useState<AnnouncementPriority>('medium')
  const [newTargetRole, setNewTargetRole] = useState('all')

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [activeList, delList] = await Promise.all([
        announcementService.getAnnouncements(),
        announcementService.getDeletedAnnouncements(),
      ])
      setAnnouncements(activeList)
      setDeletedAnnouncements(delList)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenPublishConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !newContent.trim()) {
      toast.error('Missing fields', 'Title and Content are required.')
      return
    }
    setIsConfirmPublishOpen(true)
  }

  const handleCommitPublish = async () => {
    setIsSubmitting(true)
    try {
      await announcementService.createAnnouncement({
        title: newTitle,
        content: newContent,
        category: newCategory,
        priority: newPriority,
        target_role: newTargetRole,
        created_by: user?.profile?.id,
      })

      toast.success('Notice Broadcasted', `"${newTitle}" is now live across institutional panels.`)
      setIsConfirmPublishOpen(false)
      setIsCreateModalOpen(false)
      setNewTitle('')
      setNewContent('')
      await loadData()
    } catch (err: any) {
      toast.error('Publish Failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!announcementToDelete) return
    setIsSubmitting(true)
    try {
      await announcementService.softDeleteAnnouncement(announcementToDelete.id, user?.profile?.id, user?.profile?.name)
      toast.success('Notice Moved to Trash', 'Moved to Recently Deleted tab.')
      setAnnouncementToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestore = async (id: string) => {
    await announcementService.restoreAnnouncement(id)
    toast.success('Notice Restored', 'Restored to active bulletin.')
    await loadData()
  }

  const handlePermanentDelete = async (id: string) => {
    await announcementService.permanentDeleteAnnouncement(id)
    toast.success('Notice Erased', 'Permanently deleted from database.')
    await loadData()
  }

  const filtered = announcements.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.content.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || a.category === selectedCategory
    const matchesPriority = selectedPriority === 'all' || a.priority === selectedPriority
    return matchesSearch && matchesCategory && matchesPriority
  })

  const tabItems = [
    { id: 'announcements', label: 'Broadcast Notices', count: announcements.length },
    ...(isStaff
      ? [
          {
            id: 'trash',
            label: 'Recently Deleted',
            badge: deletedAnnouncements.length > 0 ? String(deletedAnnouncements.length) : undefined,
          },
        ]
      : []),
  ]

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto text-left animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-indigo-500" />
            Institutional Announcements & Circulars
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Official circulars, examination notifications, and departmental broadcasts.
          </p>
        </div>

        {isStaff && (
          <Button
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Broadcast Notice
          </Button>
        )}
      </div>

      {isStaff && <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />}

      {activeTab === 'announcements' && (
        <div className="space-y-4">
          {/* Search Toolbar */}
          <div className="p-3.5 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                placeholder="Search circulars by keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs h-9"
              >
                <option value="all">All Categories</option>
                <option value="academic">Academic</option>
                <option value="examination">Examination</option>
                <option value="placement">Placement</option>
                <option value="events">Events</option>
                <option value="general">General</option>
                <option value="emergency">Emergency</option>
              </Select>
            </div>
          </div>

          {/* List of Notices */}
          {isLoading ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)] bento-card">
              Loading notices...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center bento-card space-y-2">
              <p className="text-sm font-semibold text-[var(--text-primary)]">No notices found</p>
              <p className="text-xs text-[var(--text-secondary)]">All circulars are up to date.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((ann) => {
                const isUrgent = ann.priority === 'urgent' || ann.priority === 'high'

                return (
                  <div
                    key={ann.id}
                    className={`bento-card p-5 space-y-3 hover:border-[var(--border-strong)] transition-all ${
                      isUrgent ? 'border-amber-500/30 bg-amber-500/5' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="mono-pill text-[10px] uppercase font-bold">
                            {ann.category}
                          </span>
                          <span
                            className={`mono-pill text-[10px] uppercase font-bold ${
                              ann.priority === 'urgent'
                                ? 'bg-red-500/10 text-red-500 border-red-500/30'
                                : ann.priority === 'high'
                                ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                                : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {ann.priority} Priority
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)] font-mono">
                            {ann.published_at ? formatDate(ann.published_at) : 'Recent'}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">
                          {ann.title}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                          {ann.content}
                        </p>
                      </div>

                      {isStaff && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setAnnouncementToDelete(ann)}
                          leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* RECYCLE BIN TAB */}
      {activeTab === 'trash' && isStaff && (
        <RecentlyDeletedView
          moduleName="Announcements"
          items={deletedAnnouncements}
          onRestore={handleRestore}
          onPermanentDelete={handlePermanentDelete}
          isLoading={isLoading}
        />
      )}

      {/* Create Announcement Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Broadcast Campus Circular"
        subtitle="Post urgent notice or administrative memorandum"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublishConfirm} className="space-y-4">
          <Input
            label="Notice Subject / Headline"
            required
            placeholder="e.g. Schedule Revision for Mid-Term Laboratory Examinations"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as any)}
            >
              <option value="academic">Academic</option>
              <option value="examination">Examination</option>
              <option value="placement">Placement</option>
              <option value="events">Events</option>
              <option value="general">General</option>
              <option value="emergency">Emergency</option>
            </Select>

            <Select
              label="Priority Level"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as any)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>

            <Select
              label="Audience"
              value={newTargetRole}
              onChange={(e) => setNewTargetRole(e.target.value)}
            >
              <option value="all">Entire Campus</option>
              <option value="student">Students Only</option>
              <option value="faculty">Faculty Only</option>
            </Select>
          </div>

          <Textarea
            label="Notice Content & Directives"
            required
            rows={4}
            placeholder="Official details, instructions, links, or contact points..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Review & Broadcast
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal Before Broadcast */}
      <ActionConfirmModal
        isOpen={isConfirmPublishOpen}
        onClose={() => setIsConfirmPublishOpen(false)}
        onConfirm={handleCommitPublish}
        title="Confirm Announcement Broadcast"
        message={`Are you sure you want to broadcast "${newTitle}" to ${newTargetRole === 'all' ? 'the entire institution' : newTargetRole + 's'}?`}
        confirmText="Broadcast Notice"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft Delete Modal */}
      <ActionConfirmModal
        isOpen={Boolean(announcementToDelete)}
        onClose={() => setAnnouncementToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Notice"
        message={`Are you sure you want to remove "${announcementToDelete?.title}"?`}
        confirmText="Move to Trash"
        variant="danger"
        subtext="You can restore this notice at any time from the Recently Deleted tab."
        isLoading={isSubmitting}
      />
    </div>
  )
}
