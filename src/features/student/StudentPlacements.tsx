import { useState } from 'react'
import { Briefcase, Building2, MapPin, DollarSign, Calendar, CheckCircle2, AlertCircle, X } from 'lucide-react'
import { MOCK_PLACEMENTS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentPlacements() {
  const [placements, setPlacements] = useState(MOCK_PLACEMENTS)
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null)
  const [appliedSuccess, setAppliedSuccess] = useState<string | null>(null)

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault()
    if (!applyingJobId) return
    setPlacements(prev => prev.map(p => p.id === applyingJobId ? { ...p, is_applied: true } : p))
    setAppliedSuccess('Application submitted successfully to company recruiter!')
    setApplyingJobId(null)
    setTimeout(() => setAppliedSuccess(null), 4000)
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Placements & Job Opportunities</h1>
        <p className="text-xs text-slate-500 mt-1">Campus recruitment drives, full-time engineering roles, and pre-placement offers</p>
      </div>

      {appliedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {appliedSuccess}
        </div>
      )}

      {/* Jobs Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {placements.map((job) => (
          <div key={job.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-base border border-purple-100">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{job.title}</h3>
                    <p className="text-xs font-semibold text-purple-700">{job.company?.name}</p>
                  </div>
                </div>

                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                  {job.package_ctc}
                </span>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{job.description}</p>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl">
                <div>
                  <span className="text-slate-400 block">Min. CGPA</span>
                  <strong className="text-slate-700">{job.eligibility_cgpa}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Application Deadline</span>
                  <strong className="text-slate-700">{formatDate(job.deadline || job.application_deadline || new Date().toISOString())}</strong>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{job.location}</span>
              </div>

              {job.is_applied ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200/60">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                </span>
              ) : job.is_eligible ? (
                <button
                  onClick={() => setApplyingJobId(job.id)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-600/20"
                >
                  Apply Now
                </button>
              ) : (
                <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-xl">
                  Not Eligible
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Apply Modal */}
      {applyingJobId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Confirm Job Application</h3>
              <button onClick={() => setApplyingJobId(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-4">
              <div className="p-4 bg-indigo-50/60 border border-indigo-100 rounded-xl space-y-1">
                <p className="text-xs font-bold text-indigo-950">
                  {placements.find(p => p.id === applyingJobId)?.title}
                </p>
                <p className="text-xs text-indigo-700">
                  {placements.find(p => p.id === applyingJobId)?.company?.name} • {placements.find(p => p.id === applyingJobId)?.package_ctc}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Resume Attachment</label>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-center justify-between">
                  <span className="font-medium text-slate-700">Arjun_Sharma_Resume_2024.pdf</span>
                  <span className="text-indigo-600 font-semibold cursor-pointer hover:underline">Change</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Cover Letter / Note to Recruiter (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Explain why you are a great fit for this position..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyingJobId(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-600/20"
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
