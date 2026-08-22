import { useState, useEffect } from 'react'
import { Megaphone, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { announcementService } from '@/services/announcementService'
import { facultyService } from '@/services/facultyService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Announcement, AnnouncementCategory, AnnouncementPriority, FacultyClass, DeletedItemRecord } from '@/types'

export function FacultyAnnouncements() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('active')
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [deletedAnnouncements, setDeletedAnnouncements] = useState<DeletedItemRecord[]>([])
  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false)
  const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'academic' as AnnouncementCategory,
    priority: 'medium' as AnnouncementPriority,
    target_class: 'all',
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [anns, del, cls] = await Promise.all([
        announcementService.getAnnouncements(),
        announcementService.getDeletedAnnouncements(),
        facultyService.getMyClasses(facultyId),
      ])
      setAnnouncements(anns)
      setDeletedAnnouncements(del)
      setClasses(cls)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [facultyId])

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
      await announcementService.createAnnouncement({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        priority: formData.priority,
        target_role: 'student',
        created_by: user?.profile?.id,
      })
      toast.success('Announcement Broadcasted', 'Notice published to enrolled students.')
      setIsPublishConfirmOpen(false)
      setModalOpen(false)
      setFormData({
        title: '',
        content: '',
        category: 'academic',
        priority: 'medium',
        target_class: 'all',
      })
      await loadData()
    } catch (err: any) {
      toast.error('Failed to post announcement', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!announcementToDelete) return
    setIsSubmitting(true)
    try {
      await announcementService.softDeleteAnnouncement(announcementToDelete.id, user?.profile?.id)
      toast.success('Moved to Trash', 'Announcement moved to Recently Deleted tab.')
      setAnnouncementToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestore = async (id: string) => {
    await announcementService.restoreAnnouncement(id)
    toast.success('Announcement Restored', 'Notice restored to active list.')
    await loadData()
  }

  const handlePermanentDelete = async (id: string) => {
    await announcementService.permanentDeleteAnnouncement(id)
    toast.success('Notice Erased', 'Permanently removed from database.')
    await loadData()
  }

  const columns: Column<Announcement>[] = [
    {
      key: 'title',
      header: 'Title & Summary',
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
      key: 'published_at',
      header: 'Date',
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

  const tabs = [
    { id: 'active', label: 'Class Announcements', count: announcements.length },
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
            Class Announcements & Broadcasts
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Post updates, deadline extensions, and course materials to your assigned students.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Post Announcement
        </Button>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'active' && (
        <DataTable
          columns={columns}
          data={announcements}
          searchKey="title"
          searchPlaceholder="Search announcements..."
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
        title="Broadcast Class Announcement"
        subtitle="Notify your enrolled sections with course updates"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublish} className="space-y-4">
          <Input
            label="Subject Headline"
            required
            placeholder="e.g. Distributed Systems Lab Submission Deadline Extended"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Target Class"
              value={formData.target_class}
              onChange={(e) => setFormData({ ...formData, target_class: e.target.value })}
            >
              <option value="all">All My Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.subject?.name || c.subject_name} - Sec {c.section?.name || c.section_name}
                </option>
              ))}
            </Select>
            <Select
              label="Priority Level"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
          </div>

          <Textarea
            label="Announcement Message"
            required
            rows={4}
            placeholder="Type your announcement details here..."
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Review & Broadcast
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ActionConfirmModal
        isOpen={isPublishConfirmOpen}
        onClose={() => setIsPublishConfirmOpen(false)}
        onConfirm={handleCommitPublish}
        title="Broadcast Class Announcement"
        message={`Are you sure you want to broadcast "${formData.title}" to your students?`}
        confirmText="Broadcast Notice"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft-Delete Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(announcementToDelete)}
        onClose={() => setAnnouncementToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Announcement"
        message={`Are you sure you want to move "${announcementToDelete?.title}" to trash?`}
        confirmText="Move to Trash"
        variant="danger"
        isLoading={isSubmitting}
      />
    </div>
  )
}
