import { useState } from 'react'
import { CheckSquare, AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react'
import { MOCK_ATTENDANCE, MOCK_SUBJECTS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentAttendance() {
  const [selectedSubject, setSelectedSubject] = useState<string>('all')

  // Calculate subject breakdown
  const subjectBreakdown = MOCK_SUBJECTS.map((subj) => {
    const logs = MOCK_ATTENDANCE.filter((a) => a.subject_id === subj.id)
    const total = logs.length
    const present = logs.filter((a) => a.status === 'present' || a.status === 'late').length
    const percentage = total > 0 ? Math.round((present / total) * 100) : 100
    return {
      ...subj,
      total,
      present,
      absent: total - present,
      percentage,
      isLow: percentage < 75,
    }
  })

  const totalClasses = subjectBreakdown.reduce((acc, curr) => acc + curr.total, 0)
  const totalAttended = subjectBreakdown.reduce((acc, curr) => acc + curr.present, 0)
  const overallPercentage = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 100

  const filteredLogs = MOCK_ATTENDANCE.filter((a) => {
    if (selectedSubject === 'all') return true
    return a.subject_id === selectedSubject
  })

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Attendance Record</h1>
          <p className="text-xs text-slate-500 mt-1">Minimum 75% aggregate attendance required for semester examinations</p>
        </div>
      </div>

      {/* Overall stats card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className={`w-20 h-20 rounded-2xl flex items-center justify-center font-extrabold text-2xl border-2 ${
            overallPercentage >= 75
              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
              : 'bg-rose-50 text-rose-700 border-rose-300'
          }`}>
            {overallPercentage}%
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Overall Attendance</h2>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                overallPercentage >= 75 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {overallPercentage >= 75 ? 'Eligible' : 'Critical Warning'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              You have attended <strong>{totalAttended}</strong> out of <strong>{totalClasses}</strong> total recorded sessions.
            </p>
          </div>
        </div>

        {overallPercentage < 75 && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>Attendance below 75% threshold. Please contact your department coordinator.</span>
          </div>
        )}
      </div>

      {/* Subject-Wise Attendance Breakdown */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-800">Subject-wise Attendance Status</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjectBreakdown.map((subj) => (
            <div key={subj.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono">
                  {subj.code}
                </span>
                <span className={`text-xs font-bold ${subj.isLow ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {subj.percentage}%
                </span>
              </div>
              <h3 className="text-xs font-bold text-slate-900 truncate">{subj.name}</h3>

              {/* Progress bar */}
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${subj.isLow ? 'bg-rose-500' : 'bg-emerald-500'}`}
                  style={{ width: `${subj.percentage}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                <span>Attended: {subj.present}/{subj.total}</span>
                <span>Missed: {subj.absent}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-800">Detailed Attendance Log</h2>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All Subjects</option>
            {MOCK_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => {
                const sub = MOCK_SUBJECTS.find(s => s.id === log.subject_id)
                return (
                  <tr key={log.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-medium text-slate-700">{formatDate(log.date)}</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900">{sub?.name}</span>
                      <span className="text-[10px] text-slate-400 block">{sub?.code}</span>
                    </td>
                    <td className="py-3 px-4">
                      {log.status === 'present' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          <CheckCircle className="w-3 h-3" /> Present
                        </span>
                      ) : log.status === 'late' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                          <Clock className="w-3 h-3" /> Late
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">
                          <XCircle className="w-3 h-3" /> Absent
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{log.remarks || 'Regular session'}</td>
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
