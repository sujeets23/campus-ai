import { useState } from 'react'
import { ClipboardList, Calendar, CheckCircle, Clock, AlertCircle, Upload, X } from 'lucide-react'
import { MOCK_ASSIGNMENTS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentAssignments() {
  const [assignments, setAssignments] = useState(MOCK_ASSIGNMENTS)
  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [submissionFile, setSubmissionFile] = useState<string>('')
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null)

  const handleOpenSubmit = (id: string) => {
    setSubmittingId(id)
    setSubmissionFile('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!submittingId) return
    setAssignments(prev => prev.map(a => a.id === submittingId ? { ...a, is_submitted: true } : a))
    setSubmissionSuccess(`Assignment submitted successfully!`)
    setSubmittingId(null)
    setTimeout(() => setSubmissionSuccess(null), 4000)
  }

  const today = new Date()

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Assignments & Coursework</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Track submissions, upcoming deadlines, and grading criteria</p>
      </div>

      {submissionSuccess && (
        <div className="p-4 bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          {submissionSuccess}
        </div>
      )}

      {/* Grid of assignments */}
      <div className="grid md:grid-cols-2 gap-4">
        {assignments.map((item) => {
          const isPastDue = new Date(item.due_date) < today
          const isSubmitted = item.is_submitted

          return (
            <div key={item.id} className="bento-card p-5 sm:p-6 flex flex-col justify-between space-y-4 hover:border-[var(--border-strong)] transition-all">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="mono-pill text-[10px]">
                    {item.subject?.name ?? 'Coursework'}
                  </span>
                  {isSubmitted ? (
                    <span className="mono-pill text-[10px]">
                      <CheckCircle className="w-3.5 h-3.5" /> Graded / Submitted
                    </span>
                  ) : isPastDue ? (
                    <span className="mono-pill text-[10px]">
                      <AlertCircle className="w-3.5 h-3.5" /> Past Deadline
                    </span>
                  ) : (
                    <span className="mono-pill text-[10px]">
                      <Clock className="w-3.5 h-3.5" /> Pending Submission
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-[var(--text-primary)]">{item.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <div className="text-[11px] text-[var(--text-secondary)] space-y-0.5">
                  <p>Due: <strong className="text-[var(--text-primary)]">{formatDate(item.due_date)}</strong></p>
                  <p>Max Marks: <strong className="text-[var(--text-primary)] font-mono">{item.max_marks} pts</strong></p>
                </div>

                {!isSubmitted ? (
                  <button
                    onClick={() => handleOpenSubmit(item.id)}
                    className="mono-btn-primary py-2 px-3.5 text-xs"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Submit Solution
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-[var(--text-muted)] font-mono">Submission Verified</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Submit Assignment Modal */}
      {submittingId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-card)] rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-[var(--border-strong)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">Submit Assignment Solution</h3>
              <button onClick={() => setSubmittingId(null)} className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Attach Solution File (PDF, ZIP, IPYNB)</label>
                <input
                  type="file"
                  required
                  onChange={(e) => setSubmissionFile(e.target.files?.[0]?.name ?? '')}
                  className="w-full text-xs text-[var(--text-secondary)] file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-black file:text-white dark:file:bg-white dark:file:text-black hover:file:opacity-90 cursor-pointer border border-[var(--border-strong)] rounded-2xl p-2 bg-[var(--bg-card-muted)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Submission Notes & Repository Link (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Paste GitHub link or notes for faculty grading..."
                  className="w-full p-3 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl focus:outline-none focus:border-[var(--text-primary)] text-[var(--text-primary)]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setSubmittingId(null)}
                  className="px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="mono-btn-primary py-2 px-5 text-xs"
                >
                  Confirm & Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
