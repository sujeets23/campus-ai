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
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Assignments & Coursework</h1>
        <p className="text-xs text-slate-500 mt-1">Track submissions, deadlines, and view evaluation marks</p>
      </div>

      {submissionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          {submissionSuccess}
        </div>
      )}

      {/* Grid of assignments */}
      <div className="grid md:grid-cols-2 gap-4">
        {assignments.map((item) => {
          const isPastDue = new Date(item.due_date) < today
          const isSubmitted = item.is_submitted

          return (
            <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                    {item.subject?.name ?? 'Subject'}
                  </span>
                  {isSubmitted ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                      <CheckCircle className="w-3 h-3" /> Submitted
                    </span>
                  ) : isPastDue ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200/60">
                      <AlertCircle className="w-3 h-3" /> Overdue
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/60">
                      <Clock className="w-3 h-3" /> Pending
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="text-[11px] text-slate-500 space-y-0.5">
                  <p>Due: <strong className="text-slate-700">{formatDate(item.due_date)}</strong></p>
                  <p>Max Marks: <strong className="text-slate-700">{item.max_marks}</strong></p>
                </div>

                {!isSubmitted ? (
                  <button
                    onClick={() => handleOpenSubmit(item.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Submit Now
                  </button>
                ) : (
                  <span className="text-xs font-medium text-slate-400">Submission Recorded</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Submit Assignment Modal */}
      {submittingId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Submit Assignment</h3>
              <button onClick={() => setSubmittingId(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Attach Solution File (PDF, ZIP, DOCX)</label>
                <input
                  type="file"
                  required
                  onChange={(e) => setSubmissionFile(e.target.files?.[0]?.name ?? '')}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer border border-slate-200 rounded-xl p-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Submission Notes (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Add any comments or Github links for the faculty..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmittingId(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-600/20"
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
