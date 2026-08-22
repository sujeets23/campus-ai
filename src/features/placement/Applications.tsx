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
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Student Recruitment Pipeline</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Review candidate applications, screen eligibility, and progress students across interview rounds</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs bg-[var(--bg-card-muted)] border border-[var(--border-strong)] rounded-xl px-3 py-2 focus:outline-none text-[var(--text-primary)]"
          >
            <option value="all">All Hiring Stages</option>
            <option value="applied">Applied (Screening)</option>
            <option value="shortlisted">Shortlisted (Interviews)</option>
            <option value="selected">Selected (Offered)</option>
            <option value="rejected">Ineligible / Rejected</option>
          </select>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {successMsg}
        </div>
      )}

      {/* Applications Table */}
      <div className="bento-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-card-muted)] border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase text-[10px] font-mono">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">Candidate</th>
                <th className="py-3.5 px-4 sm:px-6">Job Role</th>
                <th className="py-3.5 px-4 sm:px-6">Company</th>
                <th className="py-3.5 px-4 sm:px-6">Package</th>
                <th className="py-3.5 px-4 sm:px-6">Applied Date</th>
                <th className="py-3.5 px-4 sm:px-6">Stage</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((app, index) => {
                const student = MOCK_STUDENTS[index % MOCK_STUDENTS.length]
                return (
                  <tr key={app.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                    <td className="py-3.5 px-4 sm:px-6 font-bold text-[var(--text-primary)]">
                      {student.profile.name}
                      <span className="text-[10px] text-[var(--text-muted)] block font-mono font-normal">Roll: {student.roll_no} · CGPA: {student.cgpa}</span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 font-semibold text-[var(--text-primary)]">{app.placement?.role || app.placement?.title}</td>
                    <td className="py-3.5 px-4 sm:px-6 text-[var(--text-secondary)] font-semibold">{app.placement?.company?.name}</td>
                    <td className="py-3.5 px-4 sm:px-6 font-mono font-bold text-[var(--text-primary)]">{app.placement?.package_lpa ? `${app.placement?.package_lpa} LPA` : (app.placement as any)?.package_ctc}</td>
                    <td className="py-3.5 px-4 sm:px-6 text-[var(--text-muted)] font-mono">{formatDate(app.applied_at)}</td>
                    <td className="py-3.5 px-4 sm:px-6">
                      <span className="mono-pill text-[10px] uppercase">
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleUpdateStatus(app.id, 'shortlisted')}
                          className="px-2.5 py-1 text-[10px] font-bold bg-[var(--bg-card)] hover:bg-[var(--bg-card-muted)] text-[var(--text-primary)] rounded-lg border border-[var(--border-strong)] transition-colors cursor-pointer"
                        >
                          Shortlist
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(app.id, 'selected')}
                          className="px-2.5 py-1 text-[10px] font-bold bg-black text-white dark:bg-white dark:text-black hover:opacity-90 rounded-lg shadow-sm transition-opacity cursor-pointer"
                        >
                          Select
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(app.id, 'rejected')}
                          className="px-2.5 py-1 text-[10px] font-bold bg-[var(--bg-card)] hover:text-red-500 text-[var(--text-muted)] rounded-lg border border-[var(--border-subtle)] transition-colors cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
