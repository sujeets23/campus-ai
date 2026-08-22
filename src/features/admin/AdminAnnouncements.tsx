import { useState, useEffect } from 'react'
import { Megaphone, Plus, Trash2 } from 'lucide-react'
import { announcementService } from '@/services/announcementService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Announcement, AnnouncementCategory, AnnouncementPriority, DeletedItemRecord } from '@/types'

export function AdminAnnouncements() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('active')
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [deletedAnnouncements, setDeletedAnnouncements] = useState<DeletedItemRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false)
  const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'general' as AnnouncementCategory,
    priority: 'medium' as AnnouncementPriority,
    target_role: 'all',
  })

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

  const handleOpenPublish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.content) {
      toast.error('Required Fields', 'Title and Content are required.')
      return
    }
    setIsPublishConfirmOpen(true)
  }

  const handleCommitPublish = async () => {
    setIsSubmitting(true)
    try {
      await announcementService.createAnnouncement(formData)
      toast.success('Notice Published', `"${formData.title}" is now broadcasted.`)
      setIsPublishConfirmOpen(false)
      setModalOpen(false)
      setFormData({
        title: '',
        content: '',
        category: 'general',
        priority: 'medium',
        target_role: 'all',
      })
      await loadData()
    } catch (err: any) {
      toast.error('Failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!announcementToDelete) return
    setIsSubmitting(true)
    try {
      await announcementService.softDeleteAnnouncement(announcementToDelete.id)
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

  const columns: Column<Announcement>[] = [
    {
      key: 'title',
      header: 'Title & Category',
      sortable: true,
      render: (r) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="mono-pill text-[10px] uppercase font-bold">{r.category}</span>
            <span className="font-bold text-[var(--text-primary)]">{r.title}</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] line-clamp-1">{r.content}</p>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (r) => <span className="mono-pill text-[10px] uppercase font-bold">{r.priority}</span>,
    },
    {
      key: 'target_role',
      header: 'Target Audience',
      render: (r) => <span className="mono-pill text-[10px] uppercase">{r.target_role || 'all'}</span>,
    },
    {
      key: 'published_at',
      header: 'Published On',
      sortable: true,
      render: (r) => <span className="font-mono text-xs">{r.published_at ? new Date(r.published_at).toLocaleDateString() : 'Recent'}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <Button
          variant="danger"
          size="sm"
          onClick={() => setAnnouncementToDelete(r)}
          leftIcon={<Trash2 className="w-3.5 h-3.5" />}
        >
          Remove
        </Button>
      ),
    },
  ]

  const tabItems = [
    { id: 'active', label: 'Active Broadcast Notices', count: announcements.length },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedAnnouncements.length > 0 ? String(deletedAnnouncements.length) : undefined,
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-indigo-500" />
            Administrative Broadcasts & Notices
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Post institutional announcements, emergency alerts, and circulars across campus.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Post Announcement
        </Button>
      </div>

      <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'active' && (
        <DataTable
          columns={columns}
          data={announcements}
          searchKey="title"
          searchPlaceholder="Search notices..."
        />
      )}

      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Announcements"
          items={deletedAnnouncements}
          onRestore={handleRestore}
          onPermanentDelete={handlePermanentDelete}
          isLoading={isLoading}
        />
      )}

      {/* Post Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Broadcast Administrative Notice"
        subtitle="Publish institutional announcement across portal dashboards"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublish} className="space-y-4">
          <Input
            label="Notice Title"
            required
            placeholder="e.g. Annual Campus Sports & Cultural Festival Schedule"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
            >
              <option value="general">General</option>
              <option value="academic">Academic</option>
              <option value="examination">Examination</option>
              <option value="placement">Placement</option>
              <option value="events">Events</option>
              <option value="emergency">Emergency</option>
            </Select>
            <Select
              label="Priority"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
            <Select
              label="Target Audience"
              value={formData.target_role}
              onChange={(e) => setFormData({ ...formData, target_role: e.target.value })}
            >
              <option value="all">Entire Campus</option>
              <option value="student">Students Only</option>
              <option value="faculty">Faculty Only</option>
            </Select>
          </div>

          <Textarea
            label="Content"
            required
            rows={4}
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Review & Post
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ActionConfirmModal
        isOpen={isPublishConfirmOpen}
        onClose={() => setIsPublishConfirmOpen(false)}
        onConfirm={handleCommitPublish}
        title="Broadcast Announcement"
        message={`Are you sure you want to broadcast "${formData.title}" to ${formData.target_role === 'all' ? 'the entire campus' : formData.target_role + 's'}?`}
        confirmText="Broadcast Notice"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft-Delete Modal */}
      <ActionConfirmModal
        isOpen={Boolean(announcementToDelete)}
        onClose={() => setAnnouncementToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Notice"
        message={`Are you sure you want to remove "${announcementToDelete?.title}"?`}
        confirmText="Move to Trash"
        variant="danger"
        isLoading={isSubmitting}
      />
    </div>
  )
}
