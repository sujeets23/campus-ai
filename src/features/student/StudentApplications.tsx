import { useState } from 'react'
import { FileCheck, Building2, Calendar, Clock, CheckCircle2, AlertCircle } from 'lucide-react'
import { MOCK_PLACEMENT_APPLICATIONS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentApplications() {
  const [applications] = useState(MOCK_PLACEMENT_APPLICATIONS)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Placement Applications</h1>
        <p className="text-xs text-slate-500 mt-1">Track your recruitment pipeline, interview rounds, and offer letters</p>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-slate-400 text-xs">
          You have not submitted any placement applications yet.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-lg border border-purple-100">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{app.placement?.title ?? 'Software Engineer'}</h3>
                    <p className="text-xs font-semibold text-purple-700">{app.placement?.company?.name ?? 'TCS'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">
                    {app.placement?.package_ctc ?? '7.0 LPA'}
                  </span>
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold capitalize ${
                    app.status === 'selected'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : app.status === 'shortlisted'
                      ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                      : app.status === 'applied'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-rose-100 text-rose-800 border border-rose-200'
                  }`}>
                    {app.status}
                  </span>
                </div>
              </div>

              {/* Progress Stepper */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="space-y-1">
                    <div className="w-6 h-6 mx-auto rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">✓</div>
                    <span className="text-[11px] font-semibold text-slate-700 block">Applied</span>
                    <span className="text-[10px] text-slate-400 block">{formatDate(app.applied_at)}</span>
                  </div>

                  <div className="space-y-1">
                    <div className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center text-[10px] font-bold ${
                      app.status === 'shortlisted' || app.status === 'selected' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                    }`}>
                      {app.status === 'shortlisted' || app.status === 'selected' ? '✓' : '2'}
                    </div>
                    <span className="text-[11px] font-semibold text-slate-700 block">Shortlisted</span>
                    <span className="text-[10px] text-slate-400 block">Profile Screened</span>
                  </div>

                  <div className="space-y-1">
                    <div className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center text-[10px] font-bold ${
                      app.status === 'selected' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                    }`}>
                      {app.status === 'selected' ? '✓' : '3'}
                    </div>
                    <span className="text-[11px] font-semibold text-slate-700 block">Technical Round</span>
                    <span className="text-[10px] text-slate-400 block">Round Scheduled</span>
                  </div>

                  <div className="space-y-1">
                    <div className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center text-[10px] font-bold ${
                      app.status === 'selected' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                    }`}>
                      {app.status === 'selected' ? '✓' : '4'}
                    </div>
                    <span className="text-[11px] font-semibold text-slate-700 block">Offer Letter</span>
                    <span className="text-[10px] text-slate-400 block">Final Result</span>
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
