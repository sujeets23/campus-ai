import { useState, useEffect } from 'react'
import {
  Megaphone, Plus, Trash2, Calendar, ShieldAlert,
  Send, Clock, CheckCircle2, Filter
} from 'lucide-react'
import { announcementService } from '@/services/announcementService'
import { academicService } from '@/services/academicService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import type { Announcement, AnnouncementCategory, AnnouncementPriority, Department } from '@/types'

export function AdminAnnouncements() {
  const toast = useToast()
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [activeTab, setActiveTab] = useState('all')
  const [isLoading, setIsLoading] = useState(true)

  // Modal
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'general' as AnnouncementCategory,
    priority: 'medium' as AnnouncementPriority,
    target_role: 'everyone',
    department_id: '',
    status: 'published' as 'published' | 'draft' | 'scheduled',
    expires_at: '',
    attachment_url: '',
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [ann, depts] = await Promise.all([
        announcementService.getAnnouncements(),
        academicService.getDepartments(),
      ])
      setAnnouncements(ann)
      setDepartments(depts)
    } catch {
      toast.error('Failed to load broadcasts')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.content) {
      toast.error('Title and content are required')
      return
    }

    setIsSubmitting(true)
    try {
      await announcementService.createAnnouncement(formData)
      toast.success('Broadcast Created', `"${formData.title}" is now published.`)
      setCreateModalOpen(false)
      setFormData({
        title: '',
        content: '',
        category: 'general',
        priority: 'medium',
        target_role: 'everyone',
        department_id: '',
        status: 'published',
        expires_at: '',
        attachment_url: '',
      })
      await loadData()
    } catch (err: any) {
      toast.error('Failed to broadcast notice', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsSubmitting(true)
    try {
      await announcementService.deleteAnnouncement(deleteTarget.id)
      toast.success('Broadcast Removed', `"${deleteTarget.title}" has been deleted.`)
      setDeleteTarget(null)
      await loadData()
    } catch (err: any) {
      toast.error('Failed to delete announcement', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const filteredAnnouncements = announcements.filter((a) => {
    if (activeTab === 'all') return true
    if (activeTab === 'urgent') return a.priority === 'urgent' || a.priority === 'high'
    return a.category === activeTab
  })

  const priorityBadge = (priority: AnnouncementPriority) => {
    switch (priority) {
      case 'urgent':
        return <span className="mono-pill text-[10px] bg-red-500/10 text-red-500 font-bold border-red-500/30">URGENT</span>
      case 'high':
        return <span className="mono-pill text-[10px] bg-amber-500/10 text-amber-500 font-bold border-amber-500/30">HIGH</span>
      case 'medium':
        return <span className="mono-pill text-[10px]">MEDIUM</span>
      default:
        return <span className="mono-pill text-[10px] text-[var(--text-muted)]">LOW</span>
    }
  }

  const columns: Column<Announcement>[] = [
    {
      key: 'title',
      header: 'Notice Title & Details',
      sortable: true,
      render: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {priorityBadge(row.priority)}
            <span className="mono-pill text-[10px] uppercase font-bold">{row.category}</span>
          </div>
          <div className="font-bold text-[var(--text-primary)]">{row.title}</div>
          <div className="text-xs text-[var(--text-secondary)] line-clamp-1">{row.content}</div>
        </div>
      ),
    },
    {
      key: 'published_at',
      header: 'Published Date',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {new Date(row.published_at || Date.now()).toLocaleDateString([], {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (row) => (
        <button
          onClick={() => setDeleteTarget(row)}
          className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ]

  const tabs = [
    { id: 'all', label: 'All Notices', count: announcements.length },
    { id: 'urgent', label: 'Urgent / Priority', icon: ShieldAlert },
    { id: 'academic', label: 'Academic' },
    { id: 'examination', label: 'Examinations' },
    { id: 'placement', label: 'Placements' },
    { id: 'events', label: 'Campus Events' },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Institutional Broadcasts & Circulars
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Broadcast official notifications to students, faculty departments, or placement candidates.
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          New Broadcast
        </Button>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* DataTable */}
      <DataTable
        columns={columns}
        data={filteredAnnouncements}
        searchKey="title"
        searchPlaceholder="Search notices..."
        isLoading={isLoading}
        emptyMessage="No notices published in this category."
      />

      {/* CREATE MODAL */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Broadcast Institutional Circular"
        subtitle="Deliver notification across target academic groups"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Notice Title"
            required
            placeholder="e.g. End-Semester Examination Schedule — Spring 2025"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Category"
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as AnnouncementCategory })}
            >
              <option value="general">General Campus Notice</option>
              <option value="academic">Academic / Timetable</option>
              <option value="examination">Examination & Results</option>
              <option value="placement">Placements & Drives</option>
              <option value="events">Campus Events & Fests</option>
              <option value="emergency">Emergency / Alert</option>
            </Select>

            <Select
              label="Priority Level"
              required
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as AnnouncementPriority })}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium (Standard)</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent / Critical</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Target Audience"
              value={formData.target_role}
              onChange={(e) => setFormData({ ...formData, target_role: e.target.value })}
            >
              <option value="everyone">Entire Campus (All Users)</option>
              <option value="student">All Students</option>
              <option value="faculty">Faculty Members Only</option>
              <option value="placement_officer">Placement Officers Only</option>
            </Select>

            <Select
              label="Specific Department (Optional)"
              value={formData.department_id}
              onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </Select>
          </div>

          <Textarea
            label="Circular Body / Announcement Details"
            required
            rows={4}
            placeholder="Enter detailed notice content, instructions, and deadlines..."
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          />

          <Input
            label="Attachment / Reference URL (Optional)"
            placeholder="https://drive.google.com/... or document link"
            value={formData.attachment_url}
            onChange={(e) => setFormData({ ...formData, attachment_url: e.target.value })}
          />

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting} leftIcon={<Send className="w-3.5 h-3.5" />}>
              Publish Broadcast
            </Button>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRM */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Announcement"
        message={`Are you sure you want to permanently remove "${deleteTarget?.title}"?`}
        isLoading={isSubmitting}
      />
    </div>
  )
}
