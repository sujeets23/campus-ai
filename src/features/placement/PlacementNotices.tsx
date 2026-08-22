import { useState, useEffect } from 'react'
import {
  Megaphone, Plus, Send, Calendar, Clock, Trash2,
  Building2, Briefcase, CheckCircle2, Search, Eye
} from 'lucide-react'
import { announcementService } from '@/services/announcementService'
import { useAuth } from '@/features/auth/AuthContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import type { Announcement } from '@/types'

export function PlacementNotices() {
  const { user } = useAuth()
  const toast = useToast()
  const [notices, setNotices] = useState<Announcement[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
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
      const data = await announcementService.getAnnouncements('placement')
      setNotices(data)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.companyName) {
      toast.error('Title and Company Name are required')
      return
    }

    setIsSubmitting(true)
    try {
      const fullContent = `${formData.content}\n\n### Drive Logistics:\n- **Company:** ${formData.companyName}\n- **Role:** ${formData.role}\n- **CTC Package:** ${formData.packageCtc}\n- **Eligibility CGPA:** ${formData.minCgpa}\n- **Eligible Branches:** ${formData.eligibleBranches}\n- **Drive Date:** ${formData.driveDate}\n- **Registration Deadline:** ${formData.deadline}`

      await announcementService.createAnnouncement({
        title: formData.title,
        content: fullContent,
        category: 'placement',
        priority: formData.priority,
        author_id: user?.profile?.id,
        target_audience: ['student', 'placement_officer'],
        status: 'published',
      })

      toast.success('Drive Notice Broadcasted', `"${formData.title}" is now published across all student portals.`)
      setShowModal(false)
      setFormData({
        title: '',
        companyName: 'Microsoft India',
        role: 'Software Engineer (Full-Time)',
        packageCtc: '21.5 LPA',
        minCgpa: '7.5',
        driveDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        eligibleBranches: 'CSE, ECE, IT',
        priority: 'high',
        content: '',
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
      toast.success('Notice Deleted', 'Drive circular removed.')
      setDeleteTarget(null)
      await loadData()
    } catch (err: any) {
      toast.error('Delete failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const filtered = notices.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Placement Notices & Drive Broadcasts
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Broadcast official recruitment drive alerts, eligibility criteria, interview call letters, and offer updates.
          </p>
        </div>

        <Button onClick={() => setShowModal(true)} leftIcon={<Send className="w-4 h-4" />}>
          Broadcast Drive Notice
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search placement notices..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] transition-colors shadow-sm"
        />
      </div>

      {/* Notices Grid */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bento-card p-12 text-center text-xs text-[var(--text-muted)]">
            {searchQuery ? `No placement notices matching "${searchQuery}".` : 'No placement circulars broadcasted yet.'}
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className="bento-card p-5 space-y-3 hover:border-[var(--border-strong)] transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="mono-pill text-[10px] uppercase font-bold text-emerald-500 bg-emerald-500/10 border-emerald-500/30">
                    PLACEMENT DRIVE
                  </span>
                  <span className="mono-pill text-[10px] uppercase font-mono">
                    {n.priority || 'NORMAL'} PRIORITY
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  Published: {n.published_at ? new Date(n.published_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : 'Active'}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{n.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-1 whitespace-pre-line leading-relaxed">
                  {n.content}
                </p>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <Button size="sm" variant="ghost" onClick={() => setSelectedNotice(n)} leftIcon={<Eye className="w-3.5 h-3.5" />}>
                  View Full Circular
                </Button>
                <button
                  onClick={() => setDeleteTarget(n)}
                  className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                  title="Delete Notice"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* BROADCAST DRIVE NOTICE MODAL */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Broadcast Recruitment Drive Notice"
        subtitle="Publish official hiring notification to eligible students"
        maxWidth="lg"
      >
        <form onSubmit={handleBroadcast} className="space-y-4 text-left">
          <Input
            label="Notice Headline / Circular Title"
            required
            placeholder="e.g. Microsoft IDC Campus Recruitment Drive 2026 - Registration Open"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Hiring Organization"
              required
              placeholder="e.g. Microsoft IDC"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            />
            <Input
              label="Role Title"
              required
              placeholder="e.g. Software Development Engineer"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Compensation Package"
              required
              placeholder="e.g. 21.5 LPA"
              value={formData.packageCtc}
              onChange={(e) => setFormData({ ...formData, packageCtc: e.target.value })}
            />
            <Input
              label="Min CGPA Cutoff"
              required
              placeholder="e.g. 7.50"
              value={formData.minCgpa}
              onChange={(e) => setFormData({ ...formData, minCgpa: e.target.value })}
            />
            <Select
              label="Priority Level"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
            >
              <option value="medium">Normal</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent Circular</option>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Drive Date (Online / In-Person)"
              type="date"
              required
              value={formData.driveDate}
              onChange={(e) => setFormData({ ...formData, driveDate: e.target.value })}
            />
            <Input
              label="Application Deadline"
              type="date"
              required
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            />
          </div>

          <Input
            label="Eligible Branches & Degrees"
            required
            placeholder="e.g. B.Tech CSE, ECE, IT & M.Tech CS"
            value={formData.eligibleBranches}
            onChange={(e) => setFormData({ ...formData, eligibleBranches: e.target.value })}
          />

          <Textarea
            label="Full Notice Instructions & Round Details"
            rows={4}
            required
            placeholder="Provide online test links, document requirements, dress code, and instructions..."
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting} leftIcon={<Send className="w-3.5 h-3.5" />}>
              Broadcast Notice
            </Button>
          </div>
        </form>
      </Modal>

      {/* VIEW NOTICE MODAL */}
      <Modal
        isOpen={!!selectedNotice}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title || 'Notice Details'}
        subtitle={`Published: ${selectedNotice?.published_at ? new Date(selectedNotice.published_at).toLocaleDateString() : 'Active'}`}
        maxWidth="lg"
      >
        {selectedNotice && (
          <div className="space-y-4 text-left">
            <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] whitespace-pre-line leading-relaxed">
              {selectedNotice.content}
            </div>
            <div className="flex justify-end pt-2 border-t border-[var(--border-subtle)]">
              <Button variant="secondary" size="sm" onClick={() => setSelectedNotice(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* DELETE CONFIRMATION */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Drive Notice"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        isLoading={isSubmitting}
      />
    </div>
  )
}
