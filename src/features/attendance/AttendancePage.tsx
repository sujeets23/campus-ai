import { useAuth } from '@/features/auth/AuthContext'
import { cn, getAttendanceStatus, formatDate } from '@/lib/utils'
import { AlertTriangle, CheckCircle, TrendingDown } from 'lucide-react'
import { useAttendanceSummary, useAttendanceRecords } from '@/hooks/useCampusData'

export function AttendancePage() {
  const { user } = useAuth()
  const studentId = user?.student?.id ?? 'student-1'

  const { data: summary } = useAttendanceSummary(studentId)
  const { data: records = [] } = useAttendanceRecords(studentId)

  const overall = summary?.overall_percentage ?? 88
  const totalClasses = summary?.total_classes ?? 120
  const totalAttended = summary?.attended ?? 106
  const summaries = summary?.by_subject ?? []

  const recentRecords = records.slice(0, 10)

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Attendance Records</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Track your class attendance across all enrolled subjects</p>
      </div>

      {/* Overall attendance card */}
      <div className="bento-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-mono uppercase text-[var(--text-secondary)]">Overall Attendance</p>
            <p className="text-4xl font-bold text-[var(--text-primary)] font-mono mt-1">{overall}%</p>
            <p className="text-xs text-[var(--text-muted)] font-mono mt-1">{totalAttended} attended / {totalClasses} total classes</p>
          </div>
          <div className="text-right">
            <span className="mono-pill text-xs">
              {overall >= 75 ? 'Good Standing' : 'Attendance Warning'}
            </span>
            {overall < 75 && (
              <p className="text-xs text-[var(--text-secondary)] mt-2 font-mono">
                Need {Math.ceil((75 * totalClasses - totalAttended * 100) / 25)} more classes to reach 75%
              </p>
            )}
          </div>
        </div>
        <div className="w-full h-2 bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--text-primary)] rounded-full transition-all"
            style={{ width: `${overall}%` }}
          />
        </div>
      </div>

      {/* Subject-wise attendance */}
      <div>
        <h2 className="text-xs font-mono uppercase text-[var(--text-muted)] mb-3">Subject-wise Breakdown</h2>
        <div className="space-y-3">
          {summaries.map((sub) => {
            return (
              <div key={sub.subject_id} className="bento-card p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{sub.subject_name}</p>
                    <p className="text-xs text-[var(--text-muted)] font-mono mt-0.5">{sub.subject_code}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold font-mono text-[var(--text-primary)]">{sub.percentage}%</p>
                    <p className="text-xs text-[var(--text-muted)] font-mono">{sub.attended}/{sub.total_classes}</p>
                  </div>
                </div>
                <div className="w-full h-2 bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--text-primary)] rounded-full transition-all"
                    style={{ width: `${sub.percentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="mono-pill text-[10px]">
                    {sub.percentage >= 75 ? 'Safe' : 'Shortage'}
                  </span>
                  {sub.percentage < 75 && (
                    <span className="text-[11px] text-[var(--text-secondary)] font-mono">
                      Need {Math.max(0, Math.ceil((75 * sub.total_classes - sub.attended * 100) / 25))} more classes
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Thresholds */}
      <div className="bento-card p-4">
        <p className="text-xs font-mono uppercase text-[var(--text-muted)] mb-2">Attendance Thresholds</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { range: '≥ 75%', label: 'Safe Zone' },
            { range: '65–74%', label: 'Warning Band' },
            { range: '< 65%', label: 'Critical Debar' },
          ].map((t) => (
            <div key={t.label} className="text-center p-3 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
              <p className="text-sm font-bold font-mono text-[var(--text-primary)]">{t.range}</p>
              <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5">{t.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent records */}
      <div className="bento-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] font-bold text-xs text-[var(--text-primary)]">
          Recent Attendance Log
        </div>
        <div className="divide-y divide-[var(--border-subtle)]">
          {recentRecords.map((record, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3.5 hover:bg-[var(--bg-card-hover)] transition-colors">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)]" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[var(--text-primary)] truncate">{record.subject?.name ?? record.subject_id}</p>
                <p className="text-[10px] text-[var(--text-muted)] font-mono">{formatDate(record.date)}</p>
              </div>
              <span className="mono-pill text-[10px] uppercase">
                {record.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
