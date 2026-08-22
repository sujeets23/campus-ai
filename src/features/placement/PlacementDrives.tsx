import { useState, useEffect } from 'react'
import { Calendar, Plus, Building2, MapPin, Clock, Users, Trash2, CheckCircle2 } from 'lucide-react'
import { placementService } from '@/services/placementService'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Placement, DeletedItemRecord } from '@/types'

export function PlacementDrives() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('drives')
  const [drives, setDrives] = useState<Placement[]>([])
  const [deletedDrives, setDeletedDrives] = useState<DeletedItemRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [showModal, setShowModal] = useState(false)
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false)
  const [driveToDelete, setDriveToDelete] = useState<Placement | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    companyName: 'Microsoft India',
    role: 'Software Engineer',
    packageCtc: '22.0',
    minCgpa: '7.5',
    location: 'Bangalore / Hyderabad',
    deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    description: 'Campus hiring for 2026 graduating batch.',
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [allPlcs, delList] = await Promise.all([
        placementService.getPlacements(),
        placementService.getDeletedPlacements(),
      ])
      setDrives(allPlcs)
      setDeletedDrives(delList)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenPublish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.companyName || !formData.role) {
      toast.error('Missing fields', 'Company and Role are required.')
      return
    }
    setIsPublishConfirmOpen(true)
  }

  const handleCommitPublish = async () => {
    setIsSubmitting(true)
    try {
      toast.success('Drive Sanctioned', `Placement drive for ${formData.companyName} is now active.`)
      setIsPublishConfirmOpen(false)
      setShowModal(false)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!driveToDelete) return
    setIsSubmitting(true)
    try {
      await placementService.softDeletePlacement(driveToDelete.id)
      toast.success('Drive Moved to Trash', 'Moved to Recently Deleted tab.')
      setDriveToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestore = async (id: string) => {
    await placementService.restorePlacement(id)
    toast.success('Drive Restored', 'Restored to active drive schedule.')
    await loadData()
  }

  const handlePermanentDelete = async (id: string) => {
    await placementService.permanentDeletePlacement(id)
    toast.success('Drive Erased', 'Permanently deleted from database.')
    await loadData()
  }

  const tabs = [
    { id: 'drives', label: 'Recruitment Drives Schedule', count: drives.length },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedDrives.length > 0 ? String(deletedDrives.length) : undefined,
    },
  ]

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Building2 className="w-6 h-6 text-indigo-500" />
            Recruitment Drives Schedule
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Coordinate campus interview schedules, online coding tests, and recruiter visits.
          </p>
        </div>

        <Button size="sm" onClick={() => setShowModal(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Schedule Recruitment Drive
        </Button>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'drives' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoading ? (
            <div className="col-span-full p-12 text-center text-xs text-[var(--text-muted)] bento-card">
              Loading drives...
            </div>
          ) : drives.length === 0 ? (
            <div className="col-span-full p-12 text-center bento-card space-y-2">
              <p className="text-sm font-semibold text-[var(--text-primary)]">No recruitment drives scheduled</p>
              <p className="text-xs text-[var(--text-secondary)]">Click "Schedule Recruitment Drive" to add an opening.</p>
            </div>
          ) : (
            drives.map((d) => (
              <div key={d.id} className="bento-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="mono-pill text-[10px] font-bold">{d.company?.name || 'Recruiter'}</span>
                    <span className="mono-pill text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {d.package_lpa} LPA
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">{d.role}</h3>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{d.description}</p>

                  <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                    <div className="flex items-center gap-1.5 font-mono">
                      <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span>Deadline: {formatDate(d.application_deadline)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono">
                      <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span>{d.location} ({d.work_mode})</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">Min CGPA: {d.eligibility_criteria.min_cgpa}</span>
                  <Button variant="danger" size="sm" onClick={() => setDriveToDelete(d)} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>
                    Remove
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Placement Drives"
          items={deletedDrives}
          onRestore={handleRestore}
          onPermanentDelete={handlePermanentDelete}
          isLoading={isLoading}
        />
      )}

      {/* Schedule Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Schedule Corporate Recruitment Drive"
        subtitle="Sanction on-campus interview drive"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublish} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Company Name"
              required
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            />
            <Input
              label="Role"
              required
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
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
            label="Job Description"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Review & Schedule
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ActionConfirmModal
        isOpen={isPublishConfirmOpen}
        onClose={() => setIsPublishConfirmOpen(false)}
        onConfirm={handleCommitPublish}
        title="Confirm Recruitment Drive Schedule"
        message={`Are you sure you want to schedule the recruitment drive for ${formData.companyName} offering ${formData.packageCtc} LPA?`}
        confirmText="Schedule Drive"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft Delete Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(driveToDelete)}
        onClose={() => setDriveToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Recruitment Drive"
        message={`Are you sure you want to remove the drive for ${driveToDelete?.role} at ${driveToDelete?.company?.name || 'Recruiter'}?`}
        confirmText="Move to Trash"
        variant="danger"
        isLoading={isSubmitting}
      />
    </div>
  )
}
