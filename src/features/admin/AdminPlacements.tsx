import { useState, useEffect } from 'react'
import { Briefcase, Building2, TrendingUp, Award, Users, Trash2 } from 'lucide-react'
import { placementService } from '@/services/placementService'
import { formatDate } from '@/lib/utils'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Placement, DeletedItemRecord } from '@/types'

export function AdminPlacements() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('active')
  const [placements, setPlacements] = useState<Placement[]>([])
  const [deletedPlacements, setDeletedPlacements] = useState<DeletedItemRecord[]>([])
  const [placementToDelete, setPlacementToDelete] = useState<Placement | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [allPlcs, delList] = await Promise.all([
        placementService.getPlacements(),
        placementService.getDeletedPlacements(),
      ])
      setPlacements(allPlcs)
      setDeletedPlacements(delList)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSoftDelete = async () => {
    if (!placementToDelete) return
    setIsSubmitting(true)
    try {
      await placementService.softDeletePlacement(placementToDelete.id)
      toast.success('Drive Moved to Trash', 'Moved to Recently Deleted tab.')
      setPlacementToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestore = async (id: string) => {
    await placementService.restorePlacement(id)
    toast.success('Drive Restored', 'Restored to active placement listings.')
    await loadData()
  }

  const handlePermanentDelete = async (id: string) => {
    await placementService.permanentDeletePlacement(id)
    toast.success('Drive Erased', 'Permanently deleted from database.')
    await loadData()
  }

  const columns: Column<Placement>[] = [
    {
      key: 'role',
      header: 'Role & Recruiter',
      sortable: true,
      render: (job) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] flex items-center justify-center font-bold text-xs border border-[var(--border-subtle)] flex-shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-[var(--text-primary)]">{job.role}</div>
            <div className="text-[11px] text-[var(--text-secondary)]">{job.company?.name || 'Recruiter'} · {job.location}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'package_lpa',
      header: 'Compensation (CTC)',
      sortable: true,
      render: (job) => (
        <span className="mono-pill text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
          {job.package_lpa} LPA
        </span>
      ),
    },
    {
      key: 'eligibility',
      header: 'Eligibility Criteria',
      render: (job) => (
        <span className="text-xs text-[var(--text-secondary)]">
          Min {job.eligibility_criteria?.min_cgpa || 6.5} CGPA · Max {job.eligibility_criteria?.max_backlogs || 0} Backlogs
        </span>
      ),
    },
    {
      key: 'application_deadline',
      header: 'Deadline',
      sortable: true,
      render: (job) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {formatDate(job.application_deadline)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (job) => (
        <Button
          variant="danger"
          size="sm"
          onClick={() => setPlacementToDelete(job)}
          leftIcon={<Trash2 className="w-3.5 h-3.5" />}
        >
          Remove
        </Button>
      ),
    },
  ]

  const tabs = [
    { id: 'active', label: 'Active Placement Drives', count: placements.length },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedPlacements.length > 0 ? String(deletedPlacements.length) : undefined,
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200 max-w-6xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
          <Briefcase className="w-6 h-6 text-indigo-500" />
          Campus Placements & Corporate Recruitment
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Real-time placement drive monitoring, compensation metrics, and institutional recruiter partnerships.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1">
          <span className="text-[11px] text-[var(--text-muted)] font-medium">Total Offers</span>
          <p className="text-2xl font-bold font-mono text-[var(--text-primary)]">52</p>
          <span className="text-[10px] text-emerald-500 font-semibold">+18% vs Last Year</span>
        </Card>
        <Card className="p-4 space-y-1">
          <span className="text-[11px] text-[var(--text-muted)] font-medium">Average Package</span>
          <p className="text-2xl font-bold font-mono text-[var(--text-primary)]">14.8 LPA</p>
          <span className="text-[10px] text-[var(--text-muted)]">Across 4 Departments</span>
        </Card>
        <Card className="p-4 space-y-1">
          <span className="text-[11px] text-[var(--text-muted)] font-medium">Highest Package</span>
          <p className="text-2xl font-bold font-mono text-emerald-500">24.0 LPA</p>
          <span className="text-[10px] text-[var(--text-muted)]">Amazon SDE-1</span>
        </Card>
        <Card className="p-4 space-y-1">
          <span className="text-[11px] text-[var(--text-muted)] font-medium">Placement Rate</span>
          <p className="text-2xl font-bold font-mono text-[var(--text-primary)]">94.2%</p>
          <span className="text-[10px] text-emerald-500 font-semibold">Tier-1 Accreditation</span>
        </Card>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'active' && (
        <DataTable
          columns={columns}
          data={placements}
          searchKey="role"
          searchPlaceholder="Search active drives..."
        />
      )}

      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Placement Drives"
          items={deletedPlacements}
          onRestore={handleRestore}
          onPermanentDelete={handlePermanentDelete}
          isLoading={isLoading}
        />
      )}

      {/* Soft Delete Modal */}
      <ActionConfirmModal
        isOpen={Boolean(placementToDelete)}
        onClose={() => setPlacementToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Placement Drive"
        message={`Are you sure you want to remove ${placementToDelete?.role} at ${placementToDelete?.company?.name || 'Recruiter'}?`}
        confirmText="Move to Trash"
        variant="danger"
        isLoading={isSubmitting}
      />
    </div>
  )
}
