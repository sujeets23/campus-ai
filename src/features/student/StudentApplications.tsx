import { useState } from 'react'
import { FileCheck, Building2, Calendar, Clock, CheckCircle2, AlertCircle } from 'lucide-react'
import { MOCK_PLACEMENT_APPLICATIONS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentApplications() {
  const [applications] = useState(MOCK_PLACEMENT_APPLICATIONS)

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Recruitment Applications</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Track your candidate hiring stages, interviews, and final status</p>
      </div>

      {applications.length === 0 ? (
        <div className="bento-card p-12 text-center text-[var(--text-muted)] text-xs">
          You have not submitted any placement applications yet.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app.id} className="bento-card p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] flex items-center justify-center font-bold text-lg border border-[var(--border-subtle)]">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{app.placement?.role ?? app.placement?.title ?? 'Assistant Software Engineer'}</h3>
                    <p className="text-xs font-semibold text-[var(--text-secondary)]">{app.placement?.company?.name ?? 'TCS'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="mono-pill text-xs">
                    {app.placement?.package_lpa ? `${app.placement?.package_lpa} LPA` : (app.placement as any)?.package_ctc ?? '3.9 LPA'}
                  </span>
                  <span className="mono-pill text-xs uppercase">
                    {app.status}
                  </span>
                </div>
              </div>

              {/* Progress Stepper in pure Monochrome */}
              <div className="bg-[var(--bg-card-muted)] p-4 rounded-2xl border border-[var(--border-subtle)]">
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="space-y-1">
                    <div className="w-6 h-6 mx-auto rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center text-[10px] font-bold">✓</div>
                    <span className="text-[11px] font-semibold text-[var(--text-primary)] block">Applied</span>
                    <span className="text-[10px] text-[var(--text-muted)] block font-mono">{formatDate(app.applied_at)}</span>
                  </div>

                  <div className="space-y-1">
                    <div className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center text-[10px] font-bold ${
                      app.status === 'shortlisted' || app.status === 'selected' ? 'bg-black text-white dark:bg-white dark:text-black' : 'bg-[var(--border-strong)] text-[var(--text-muted)]'
                    }`}>
                      {app.status === 'shortlisted' || app.status === 'selected' ? '✓' : '2'}
                    </div>
                    <span className="text-[11px] font-semibold text-[var(--text-primary)] block">Shortlisted</span>
                    <span className="text-[10px] text-[var(--text-muted)] block font-mono">Profile Verified</span>
                  </div>

                  <div className="space-y-1">
                    <div className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center text-[10px] font-bold ${
                      app.status === 'selected' ? 'bg-black text-white dark:bg-white dark:text-black' : 'bg-[var(--border-strong)] text-[var(--text-muted)]'
                    }`}>
                      {app.status === 'selected' ? '✓' : '3'}
                    </div>
                    <span className="text-[11px] font-semibold text-[var(--text-primary)] block">Interview Round</span>
                    <span className="text-[10px] text-[var(--text-muted)] block font-mono">Panel Scheduled</span>
                  </div>

                  <div className="space-y-1">
                    <div className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center text-[10px] font-bold ${
                      app.status === 'selected' ? 'bg-black text-white dark:bg-white dark:text-black' : 'bg-[var(--border-strong)] text-[var(--text-muted)]'
                    }`}>
                      {app.status === 'selected' ? '✓' : '4'}
                    </div>
                    <span className="text-[11px] font-semibold text-[var(--text-primary)] block">Offer Letter</span>
                    <span className="text-[10px] text-[var(--text-muted)] block font-mono">Final Decision</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
