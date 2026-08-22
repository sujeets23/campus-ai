import { useState } from 'react'
import { CheckSquare, AlertTriangle, CheckCircle, XCircle, Clock, CalendarCheck } from 'lucide-react'
import { MOCK_ATTENDANCE, MOCK_SUBJECTS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentAttendance() {
  const [selectedSubject, setSelectedSubject] = useState<string>('all')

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
  const overallPercentage = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 89

  const filteredLogs = MOCK_ATTENDANCE.filter((a) => {
    if (selectedSubject === 'all') return true
    return a.subject_id === selectedSubject
  })

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Attendance Record & Eligibility</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Minimum 75% aggregate attendance is mandatory for university semester examinations</p>
      </div>

      {/* Overall stats card */}
      <div className="bento-card p-6 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-3xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] border border-[var(--border-strong)] flex items-center justify-center font-extrabold text-2xl shadow-sm font-mono">
            {overallPercentage}%
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Overall Aggregate Attendance</h2>
              <span className="mono-pill">
                {overallPercentage >= 75 ? 'Exam Eligible' : 'Attendance Shortage'}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              You have completed <strong className="text-[var(--text-primary)]">{totalAttended}</strong> out of <strong className="text-[var(--text-primary)]">{totalClasses}</strong> scheduled sessions.
            </p>
          </div>
        </div>

        {overallPercentage < 75 && (
          <div className="bg-[var(--bg-card-muted)] border border-[var(--border-strong)] rounded-2xl p-3.5 text-xs text-[var(--text-primary)] flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[var(--text-primary)] flex-shrink-0" />
            <span>Attendance below 75% threshold. Please consult with your course coordinator.</span>
          </div>
        )}
      </div>

      {/* Subject-Wise Attendance Breakdown */}
      <div className="bento-card p-6 space-y-4">
        <h2 className="text-sm font-bold text-[var(--text-primary)]">Course Attendance Ledger</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjectBreakdown.map((subj) => (
            <div key={subj.id} className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card-muted)] hover:border-[var(--border-strong)] transition-all space-y-3">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-[10px]">
                  {subj.code}
                </span>
                <span className="text-xs font-bold font-mono text-[var(--text-primary)]">
                  {subj.percentage}%
                </span>
              </div>
              <h3 className="text-xs font-bold text-[var(--text-primary)] truncate">{subj.name}</h3>

              {/* Progress bar in pure monochrome */}
              <div className="w-full bg-[var(--bg-card)] h-2 rounded-full overflow-hidden border border-[var(--border-subtle)]">
                <div
                  className="h-full rounded-full bg-[var(--text-primary)] transition-all"
                  style={{ width: `${subj.percentage}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] text-[var(--text-secondary)] pt-1">
                <span>Attended: {subj.present}/{subj.total}</span>
                <span>Missed: {subj.absent}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="bento-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">Daily Session Logs</h2>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="text-xs bg-[var(--bg-card-muted)] border border-[var(--border-strong)] rounded-xl px-3 py-1.5 focus:outline-none text-[var(--text-primary)]"
          >
            <option value="all">All Subjects</option>
            {MOCK_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-card-muted)] border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-semibold uppercase text-[10px] font-mono">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">Date</th>
                <th className="py-3.5 px-4 sm:px-6">Course Module</th>
                <th className="py-3.5 px-4 sm:px-6">Status</th>
                <th className="py-3.5 px-4 sm:px-6">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredLogs.map((log) => {
                const sub = MOCK_SUBJECTS.find(s => s.id === log.subject_id)
                return (
                  <tr key={log.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                    <td className="py-3.5 px-4 sm:px-6 font-medium text-[var(--text-primary)]">{formatDate(log.date)}</td>
                    <td className="py-3.5 px-4 sm:px-6">
                      <span className="font-semibold text-[var(--text-primary)]">{sub?.name}</span>
                      <span className="text-[10px] font-mono text-[var(--text-muted)] block">{sub?.code}</span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6">
                      <span className="mono-pill text-[10px]">
                        {log.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-[var(--text-secondary)]">{log.remarks || 'Regular Theory Lecture'}</td>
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
