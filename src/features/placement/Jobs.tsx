import { useState, useEffect } from 'react'
import {
  Briefcase,
  Plus,
  Building2,
  MapPin,
  Calendar,
  Trash2,
  Edit2,
  Search,
} from 'lucide-react'
import { placementService } from '@/services/placementService'
import { formatDate } from '@/lib/utils'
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
import type { Placement, DeletedItemRecord } from '@/types'

export function Jobs() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('jobs')
  const [jobs, setJobs] = useState<Placement[]>([])
  const [deletedJobs, setDeletedJobs] = useState<DeletedItemRecord[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  // Modals & confirmation
  const [showAddModal, setShowAddModal] = useState(false)
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Placement | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    companyName: 'Google Cloud India',
    companyType: 'Product-Based',
    packageCtc: '18.5',
    location: 'Bengaluru / Hybrid',
    minCgpa: '7.5',
    deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    description: '',
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [allPlcs, delList] = await Promise.all([
        placementService.getPlacements(),
        placementService.getDeletedPlacements(),
      ])
      setJobs(allPlcs)
      setDeletedJobs(delList)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenPublish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.companyName) {
      toast.error('Required Fields', 'Please complete the title and company name.')
      return
    }
    setIsPublishConfirmOpen(true)
  }

  const handleCommitPublish = async () => {
    setIsSubmitting(true)
    try {
      toast.success('Job Opportunity Published', `"${formData.title}" is now open for applications.`)
      setIsPublishConfirmOpen(false)
      setShowAddModal(false)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!deleteTarget) return
    setIsSubmitting(true)
    try {
      await placementService.softDeletePlacement(deleteTarget.id)
      toast.success('Opportunity Moved to Trash', 'Moved to Recently Deleted tab.')
      setDeleteTarget(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestore = async (id: string) => {
    await placementService.restorePlacement(id)
    toast.success('Opportunity Restored', 'Restored to active listings.')
    await loadData()
  }

  const handlePermanentDelete = async (id: string) => {
    await placementService.permanentDeletePlacement(id)
    toast.success('Opportunity Erased', 'Permanently deleted from database.')
    await loadData()
  }

  const filteredJobs = jobs.filter(
    (j) =>
      j.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (j.company?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.location.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const tabs = [
    { id: 'jobs', label: 'Corporate Job Openings', count: jobs.length },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedJobs.length > 0 ? String(deletedJobs.length) : undefined,
    },
  ]

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-500" />
            Corporate Job Openings & Internships
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Manage full-time campus placements, summer internships, and graduate trainee openings.
          </p>
        </div>

        <Button size="sm" onClick={() => setShowAddModal(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Post Job Opening
        </Button>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <Input
                placeholder="Search job roles, companies, or tech locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 text-xs"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)] bento-card">
              Loading openings...
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="p-12 text-center bento-card space-y-2">
              <p className="text-sm font-semibold text-[var(--text-primary)]">No job openings found</p>
              <p className="text-xs text-[var(--text-secondary)]">Click "Post Job Opening" to list a career opportunity.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredJobs.map((job) => (
                <div key={job.id} className="bento-card p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Badge variant="solid">{job.company?.name || 'Recruiter'}</Badge>
                      <span className="mono-pill text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {job.package_lpa} LPA
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">{job.role}</h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed">{job.description}</p>

                    <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1.5 font-mono">
                        <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>{job.location} ({job.work_mode})</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>Deadline: {formatDate(job.application_deadline)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">Min CGPA: {job.eligibility_criteria.min_cgpa}</span>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(job)} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Job Openings"
          items={deletedJobs}
          onRestore={handleRestore}
          onPermanentDelete={handlePermanentDelete}
          isLoading={isLoading}
        />
      )}

      {/* Post Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Post Corporate Job Opening"
        subtitle="Publish recruitment opportunity to eligible student batches"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublish} className="space-y-4">
          <Input
            label="Job Role / Designation"
            required
            placeholder="e.g. Associate Cloud Software Engineer"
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
              label="Location"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Package (LPA)"
              required
              value={formData.packageCtc}
              onChange={(e) => setFormData({ ...formData, packageCtc: e.target.value })}
            />
            <Input
              label="Min CGPA"
              required
              value={formData.minCgpa}
              onChange={(e) => setFormData({ ...formData, minCgpa: e.target.value })}
            />
            <Input
              label="Deadline"
              type="date"
              required
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            />
          </div>

          <Textarea
            label="Role Overview & Requirements"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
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
        title="Confirm Job Posting"
        message={`Are you sure you want to publish "${formData.title}" at ${formData.companyName}?`}
        confirmText="Post Opening"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft-Delete Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleSoftDelete}
        title="Remove Job Opening"
        message={`Are you sure you want to remove "${deleteTarget?.role}" at ${deleteTarget?.company?.name || 'Recruiter'}?`}
        confirmText="Move to Trash"
        variant="danger"
        isLoading={isSubmitting}
      />
    </div>
  )
}
