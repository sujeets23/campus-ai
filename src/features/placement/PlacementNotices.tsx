import { useState, useEffect } from 'react'
import {
  Megaphone,
  Plus,
  Trash2,
  Building2,
  Briefcase,
  Search,
  Eye,
  CheckCircle2,
} from 'lucide-react'
import { announcementService } from '@/services/announcementService'
import { useAuth } from '@/features/auth/AuthContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Announcement, DeletedItemRecord } from '@/types'

export function PlacementNotices() {
  const { user } = useAuth()
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('active')
  const [notices, setNotices] = useState<Announcement[]>([])
  const [deletedNotices, setDeletedNotices] = useState<DeletedItemRecord[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [isConfirmBroadcastOpen, setIsConfirmBroadcastOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null)
  const [selectedNotice, setSelectedNotice] = useState<Announcement | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const [formData, setFormData] = useState({
    title: '',
    companyName: 'Microsoft India',
    role: 'Software Engineer (Full-Time)',
    packageCtc: '21.5 LPA',
    minCgpa: '7.5',
    driveDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    eligibleBranches: 'CSE, ECE, IT',
    priority: 'high' as 'low' | 'medium' | 'high' | 'urgent',
    content: '',
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [allAnns, delList] = await Promise.all([
        announcementService.getAnnouncements('placement'),
        announcementService.getDeletedAnnouncements(),
      ])
      setNotices(allAnns)
      setDeletedNotices(delList)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenBroadcastConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.companyName) {
      toast.error('Missing fields', 'Title and Company Name are required.')
      return
    }
    setIsConfirmBroadcastOpen(true)
  }

  const handleCommitBroadcast = async () => {
    setIsSubmitting(true)
    try {
      const compiledContent = `${formData.content || ''}\n\n**Recruiter:** ${formData.companyName}\n**Role:** ${formData.role}\n**CTC:** ${formData.packageCtc}\n**Eligibility:** Min ${formData.minCgpa} CGPA (${formData.eligibleBranches})\n**Application Deadline:** ${formData.deadline}`

      await announcementService.createAnnouncement({
        title: `[Placement] ${formData.title} - ${formData.companyName}`,
        content: compiledContent,
        category: 'placement',
        priority: formData.priority,
        target_role: 'student',
        created_by: user?.profile?.id,
      })

      toast.success('Notice Broadcasted', `Recruitment circular published to eligible students.`)
      setIsConfirmBroadcastOpen(false)
      setShowModal(false)
      await loadData()
    } catch (err: any) {
      toast.error('Failed to broadcast notice', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!deleteTarget) return
    setIsSubmitting(true)
    try {
      await announcementService.softDeleteAnnouncement(deleteTarget.id, user?.profile?.id)
      toast.success('Notice Moved to Trash', 'Moved to Recently Deleted tab.')
      setDeleteTarget(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestore = async (id: string) => {
    await announcementService.restoreAnnouncement(id)
    toast.success('Notice Restored', 'Restored to active placement bulletin.')
    await loadData()
  }

  const handlePermanentDelete = async (id: string) => {
    await announcementService.permanentDeleteAnnouncement(id)
    toast.success('Notice Erased', 'Permanently deleted from database.')
    await loadData()
  }

  const filteredNotices = notices.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const tabs = [
    { id: 'active', label: 'Placement Bulletins', count: notices.length },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedNotices.length > 0 ? String(deletedNotices.length) : undefined,
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-indigo-500" />
            Placement Bulletins & Drive Circulars
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Broadcast official corporate recruitment schedules, eligibility criteria, and interview shortlists.
          </p>
        </div>

        <Button size="sm" onClick={() => setShowModal(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Broadcast Drive Notice
        </Button>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'active' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <Input
                placeholder="Search recruitment notices by company, role, or eligibility..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 text-xs"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)] bento-card">
              Loading notices...
            </div>
          ) : filteredNotices.length === 0 ? (
            <div className="p-12 text-center bento-card space-y-2">
              <p className="text-sm font-semibold text-[var(--text-primary)]">No placement notices found</p>
              <p className="text-xs text-[var(--text-secondary)]">Click "Broadcast Drive Notice" to create a circular.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredNotices.map((n) => (
                <div key={n.id} className="bento-card p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="solid">RECRUITMENT</Badge>
                      <span className="mono-pill text-[10px] uppercase font-bold">{n.priority} Priority</span>
                    </div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{n.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-3 whitespace-pre-wrap">{n.content}</p>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      {n.published_at ? new Date(n.published_at).toLocaleDateString() : 'Recent'}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => setSelectedNotice(n)} leftIcon={<Eye className="w-3.5 h-3.5" />}>
                        View Details
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => setDeleteTarget(n)} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Placement Notices"
          items={deletedNotices}
          onRestore={handleRestore}
          onPermanentDelete={handlePermanentDelete}
          isLoading={isLoading}
        />
      )}

      {/* Broadcast Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Broadcast Corporate Recruitment Notice"
        subtitle="Notify eligible batches about upcoming recruitment drives"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenBroadcastConfirm} className="space-y-4">
          <Input
            label="Notice Title"
            required
            placeholder="e.g. Campus Recruitment Drive: Microsoft Software Engineer Role"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Company Name"
              required
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            />
            <Input
              label="Job Role"
              required
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Package CTC"
              required
              value={formData.packageCtc}
              onChange={(e) => setFormData({ ...formData, packageCtc: e.target.value })}
            />
            <Input
              label="Min CGPA Cutoff"
              required
              value={formData.minCgpa}
              onChange={(e) => setFormData({ ...formData, minCgpa: e.target.value })}
            />
            <Input
              label="Application Deadline"
              type="date"
              required
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            />
          </div>

          <Textarea
            label="Recruitment Process & Guidelines"
            rows={4}
            placeholder="Selection stages (Online Assessment, Technical Interview, HR Round)..."
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setShowModal(false)}>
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
        isOpen={isConfirmBroadcastOpen}
        onClose={() => setIsConfirmBroadcastOpen(false)}
        onConfirm={handleCommitBroadcast}
        title="Confirm Recruitment Circular Broadcast"
        message={`Are you sure you want to broadcast "${formData.title}" for ${formData.companyName}?`}
        confirmText="Broadcast Notice"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft-Delete Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleSoftDelete}
        title="Remove Notice"
        message={`Are you sure you want to move "${deleteTarget?.title}" to trash?`}
        confirmText="Move to Trash"
        variant="danger"
        isLoading={isSubmitting}
      />

      {/* View Notice Modal */}
      <Modal
        isOpen={Boolean(selectedNotice)}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title || 'Notice Details'}
        maxWidth="md"
      >
        <div className="space-y-4 text-xs leading-relaxed whitespace-pre-wrap text-[var(--text-secondary)]">
          {selectedNotice?.content}
          <div className="flex justify-end pt-2 border-t border-[var(--border-subtle)]">
            <Button size="sm" variant="secondary" onClick={() => setSelectedNotice(null)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
