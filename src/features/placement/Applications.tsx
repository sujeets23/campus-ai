import { useState } from 'react'
import { FileCheck, Search, Filter, CheckCircle2, UserCheck, XCircle, Clock } from 'lucide-react'
import { MOCK_PLACEMENT_APPLICATIONS, MOCK_STUDENTS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function Applications() {
  const [applications, setApplications] = useState(MOCK_PLACEMENT_APPLICATIONS)
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleUpdateStatus = (id: string, status: any) => {
    setApplications(prev => prev.map(a => a.id === id ? { ...a, status } : a))
    setSuccessMsg(`Application status updated to ${status}!`)
    setTimeout(() => setSuccessMsg(null), 3000)
  }

  const filtered = applications.filter(a => selectedStatus === 'all' || a.status === selectedStatus)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Student Recruitment Pipeline</h1>
          <p className="text-xs text-slate-500 mt-1">Review candidate applications, screen eligibility, and progress students across interview rounds</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none"
          >
            <option value="all">All Stages</option>
            <option value="applied">Applied</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="selected">Selected</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      {/* Applications Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Applicant</th>
                <th className="py-3.5 px-4">Job Role</th>
                <th className="py-3.5 px-4">Company</th>
                <th className="py-3.5 px-4">Package</th>
                <th className="py-3.5 px-4">Applied Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    Arjun Sharma
                    <span className="text-[10px] text-slate-400 block font-normal">Roll: 21CS042 • CGPA: 8.74</span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">{app.placement?.title}</td>
                  <td className="py-3.5 px-4 text-purple-700 font-semibold">{app.placement?.company?.name}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{app.placement?.package_ctc}</td>
                  <td className="py-3.5 px-4 text-slate-500">{formatDate(app.applied_at)}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                      app.status === 'selected'
                        ? 'bg-emerald-100 text-emerald-800'
                        : app.status === 'shortlisted'
                        ? 'bg-indigo-100 text-indigo-800'
                        : app.status === 'applied'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleUpdateStatus(app.id, 'shortlisted')}
                        className="px-2 py-1 text-[10px] font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg"
                      >
                        Shortlist
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(app.id, 'selected')}
                        className="px-2 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg"
                      >
                        Select
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(app.id, 'rejected')}
                        className="px-2 py-1 text-[10px] font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
