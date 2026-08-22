import { useState } from 'react'
import { Briefcase, Building2, MapPin, DollarSign, Calendar, CheckCircle2, AlertCircle, X, Sparkles } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { MOCK_PLACEMENTS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentPlacements() {
  const { user } = useAuth()
  const profile = user?.profile
  const student = user?.student
  const studentName = profile?.name || 'Firdaus'
  const resumeFilename = `${studentName.replace(/\s+/g, '_')}_Resume_2024.pdf`

  const [placements, setPlacements] = useState(MOCK_PLACEMENTS)
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null)
  const [appliedSuccess, setAppliedSuccess] = useState<string | null>(null)

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault()
    if (!applyingJobId) return
    setPlacements(prev => prev.map(p => p.id === applyingJobId ? { ...p, is_applied: true } : p))
    setAppliedSuccess('Application submitted successfully to corporate recruiter!')
    setApplyingJobId(null)
    setTimeout(() => setAppliedSuccess(null), 4000)
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Placements & Job Openings</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Campus recruitment drives, full-time engineering roles, and pre-placement offers</p>
      </div>

      {appliedSuccess && (
        <div className="p-4 bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {appliedSuccess}
        </div>
      )}

      {/* Jobs Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {placements.map((job) => (
          <div key={job.id} className="bento-card p-6 flex flex-col justify-between space-y-4 hover:border-[var(--border-strong)] transition-all">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] flex items-center justify-center font-bold text-base border border-[var(--border-subtle)]">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{job.role || job.title}</h3>
                    <p className="text-xs font-semibold text-[var(--text-secondary)]">{job.company?.name}</p>
                  </div>
                </div>

                <span className="mono-pill font-mono font-bold text-xs">
                  {job.package_lpa ? `${job.package_lpa} LPA` : (job as any).package_ctc}
                </span>
              </div>

              <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">{job.description}</p>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-[var(--text-secondary)] bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] p-3 rounded-2xl">
                <div>
                  <span className="text-[var(--text-muted)] block">Min. CGPA Criteria</span>
                  <strong className="text-[var(--text-primary)] font-mono">{job.eligibility_criteria?.min_cgpa || (job as any).eligibility_cgpa || '7.0'}</strong>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">Application Deadline</span>
                  <strong className="text-[var(--text-primary)] font-mono">{formatDate(job.application_deadline || (job as any).deadline || new Date().toISOString())}</strong>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>{job.location}</span>
              </div>

              {job.is_applied ? (
                <span className="mono-pill text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                </span>
              ) : job.is_eligible !== false ? (
                <button
                  onClick={() => setApplyingJobId(job.id)}
                  className="mono-btn-primary py-2 px-4 text-xs"
                >
                  Apply Now
                </button>
              ) : (
                <span className="mono-pill text-xs">
                  CGPA Ineligible
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Apply Modal */}
      {applyingJobId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-card)] rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-[var(--border-strong)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">Confirm Job Application</h3>
              <button onClick={() => setApplyingJobId(null)} className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-4">
              <div className="p-4 bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] rounded-2xl space-y-1">
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  {placements.find(p => p.id === applyingJobId)?.role || placements.find(p => p.id === applyingJobId)?.title}
                </p>
                <p className="text-xs text-[var(--text-secondary)] font-semibold font-mono">
                  {placements.find(p => p.id === applyingJobId)?.company?.name} · {placements.find(p => p.id === applyingJobId)?.package_lpa} LPA
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Attached Profile Resume</label>
                <div className="p-3 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-xs flex items-center justify-between">
                  <span className="font-medium text-[var(--text-primary)] font-mono">{resumeFilename}</span>
                  <span className="font-semibold text-[var(--text-primary)] cursor-pointer hover:underline">Attached</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Candidate Note to Recruiter (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Share a short summary of your technical projects and skills..."
                  className="w-full p-3 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl focus:outline-none focus:border-[var(--text-primary)] text-[var(--text-primary)]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setApplyingJobId(null)}
                  className="px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="mono-btn-primary py-2 px-5 text-xs"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
