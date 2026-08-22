import { useState, useEffect } from 'react'
import { Megaphone, Plus, Trash2, Send, Clock, Calendar, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { announcementService } from '@/services/announcementService'
import { facultyService } from '@/services/facultyService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import type { Announcement, AnnouncementCategory, AnnouncementPriority, FacultyClass } from '@/types'

export function FacultyAnnouncements() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null)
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
      const [anns, cls] = await Promise.all([
        announcementService.getAnnouncements(),
        facultyService.getMyClasses(facultyId),
      ])
      setAnnouncements(anns)
      setClasses(cls)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [facultyId])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await announcementService.createAnnouncement({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        priority: formData.priority,
        author_id: user?.profile?.id,
        status: 'published',
      })
      toast.success('Notice Published', `"${formData.title}" delivered to student feeds.`)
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

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsSubmitting(true)
    try {
      await announcementService.deleteAnnouncement(deleteTarget.id)
      toast.success('Notice Removed', 'Announcement deleted.')
      setDeleteTarget(null)
      await loadData()
    } catch (err: any) {
      toast.error('Delete failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const columns: Column<Announcement>[] = [
    {
      key: 'title',
      header: 'Notice & Category',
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
      key: 'published_at',
      header: 'Published Date',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {new Date(r.published_at || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (r) => (
        <button
          onClick={() => setDeleteTarget(r)}
          className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Class Notices & Course Announcements
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Publish reminders, extra class notices, assignment updates, and lab schedules to your students.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Post Class Notice
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={announcements}
        searchKey="title"
        searchPlaceholder="Search announcements..."
        isLoading={isLoading}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Post Class Notice"
        subtitle="Deliver notice to students enrolled in your course"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Notice Title"
            required
            placeholder="e.g. Extra Lecture for Distributed Systems (Thursday 3 PM)"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Target Class"
              value={formData.target_class}
              onChange={(e) => setFormData({ ...formData, target_class: e.target.value })}
            >
              <option value="all">All My Assigned Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.subject_code} (Section {c.section_name})
                </option>
              ))}
            </Select>

            <Select
              label="Priority"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as AnnouncementPriority })}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium (Normal)</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent</option>
            </Select>
          </div>

          <Textarea
            label="Notice Content & Instructions"
            required
            rows={4}
            placeholder="Provide timing details, classroom location, and preparation notes..."
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting} leftIcon={<Send className="w-3.5 h-3.5" />}>
              Publish Notice
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Notice"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        isLoading={isSubmitting}
      />
    </div>
  )
}
