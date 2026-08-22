import { useState } from 'react'
import { Briefcase, Building2, TrendingUp, Award, Users, CheckCircle2 } from 'lucide-react'
import { MOCK_PLACEMENTS, MOCK_COMPANIES, MOCK_PLACEMENT_APPLICATIONS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import type { Placement } from '@/types'

export function AdminPlacements() {
  const totalOffers = 48
  const avgPackage = '14.8 LPA'
  const highestPackage = '24.0 LPA'
  const placementRate = '92.4%'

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
            <div className="font-bold text-[var(--text-primary)]">{job.role || job.title}</div>
            <div className="text-[11px] text-[var(--text-secondary)]">{job.company?.name} · {job.location}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'package_lpa',
      header: 'Compensation (CTC)',
      sortable: true,
      render: (job) => (
        <span className="mono-pill text-xs font-mono font-bold">
          {job.package_lpa ? `${job.package_lpa} LPA` : (job as any).package_ctc}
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
      header: 'Application Deadline',
      sortable: true,
      render: (job) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {formatDate(job.application_deadline || (job as any).deadline || new Date().toISOString())}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Institutional Placement Metrics & Recruiter Oversight
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Audits, recruiter affiliations, package statistics, and corporate engagement metrics.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card hover className="space-y-1">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Placement Conversion</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono tracking-tight">{placementRate}</p>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">Class of 2026</p>
        </Card>

        <Card hover className="space-y-1">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Average CTC</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono tracking-tight">{avgPackage}</p>
          <p className="text-[11px] text-[var(--text-secondary)] font-mono font-semibold">+18% YoY growth</p>
        </Card>

        <Card hover className="space-y-1">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Highest Package</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono tracking-tight">{highestPackage}</p>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">Amazon SDE Role</p>
        </Card>

        <Card hover className="space-y-1">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Total Offers</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono tracking-tight">{totalOffers}</p>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">Across 12 drives</p>
        </Card>
      </div>

      {/* Recruiter & Job Opportunities Audit */}
      <DataTable
        columns={columns}
        data={MOCK_PLACEMENTS}
        searchKey="role"
        searchPlaceholder="Search placement drives..."
      />
    </div>
  )
}
