import { MOCK_ATTENDANCE, MOCK_SUBJECTS } from '@/lib/mockData'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, getAttendanceStatus, formatDate } from '@/lib/utils'
import { AlertTriangle, CheckCircle, XCircle, TrendingDown } from 'lucide-react'

interface SubjectSummary {
  subjectId: string
  subjectName: string
  subjectCode: string
  total: number
  attended: number
  percentage: number
  status: 'safe' | 'warning' | 'critical'
}

function buildAttendanceSummary(studentId: string): SubjectSummary[] {
  const map: Record<string, { total: number; attended: number }> = {}
  MOCK_ATTENDANCE.filter((a) => a.student_id === studentId).forEach((a) => {
    if (!map[a.subject_id]) map[a.subject_id] = { total: 0, attended: 0 }
    map[a.subject_id].total++
    if (a.status === 'present' || a.status === 'late') map[a.subject_id].attended++
  })
  return Object.entries(map).map(([subjectId, data]) => {
    const pct = data.total ? Math.round((data.attended / data.total) * 100) : 0
    const subject = MOCK_SUBJECTS.find((s) => s.id === subjectId)
    return { subjectId, subjectName: subject?.name ?? subjectId, subjectCode: subject?.code ?? '', ...data, percentage: pct, status: getAttendanceStatus(pct) }
  })
}

const STATUS_CONFIG = {
  safe: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', bar: 'bg-emerald-500', icon: <CheckCircle className="w-4 h-4 text-emerald-500" />, label: 'Good' },
  warning: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', bar: 'bg-amber-500', icon: <AlertTriangle className="w-4 h-4 text-amber-500" />, label: 'Warning' },
  critical: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', bar: 'bg-red-500', icon: <TrendingDown className="w-4 h-4 text-red-500" />, label: 'Critical' },
}

export function AttendancePage() {
  const { user } = useAuth()
  const studentId = user?.student?.id ?? 'student-1'
  const summaries = buildAttendanceSummary(studentId)
  
  const totalClasses = summaries.reduce((acc, s) => acc + s.total, 0)
  const totalAttended = summaries.reduce((acc, s) => acc + s.attended, 0)
  const overall = totalClasses ? Math.round((totalAttended / totalClasses) * 100) : 0
  const overallStatus = getAttendanceStatus(overall)
  const overallConfig = STATUS_CONFIG[overallStatus]

  const recentRecords = MOCK_ATTENDANCE
    .filter((a) => a.student_id === studentId)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10)

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
        <p className="text-sm text-gray-500 mt-1">Track your class attendance across all subjects</p>
      </div>

      {/* Overall attendance card */}
      <div className={cn('rounded-xl border p-6', overallConfig.bg, overallConfig.border)}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className={cn('text-sm font-medium', overallConfig.text)}>Overall Attendance</p>
            <p className="text-4xl font-bold text-gray-900 mt-1">{overall}%</p>
            <p className="text-sm text-gray-500 mt-1">{totalAttended} attended / {totalClasses} total classes</p>
          </div>
          <div className="text-right">
            {overallConfig.icon}
            <p className={cn('text-sm font-semibold mt-1', overallConfig.text)}>{overallConfig.label}</p>
            {overall < 75 && (
              <p className="text-xs text-gray-500 mt-1">
                Need {Math.ceil((75 * totalClasses - totalAttended * 100) / 25)} more classes<br/>to reach 75%
              </p>
            )}
          </div>
        </div>
        <div className="w-full h-2 bg-white/60 rounded-full overflow-hidden">
          <div
            className={cn('h-full rounded-full transition-all', overallConfig.bar)}
            style={{ width: `${overall}%` }}
          />
        </div>
      </div>

      {/* Subject-wise attendance */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Subject-wise Breakdown</h2>
        <div className="space-y-3">
          {summaries.map((sub) => {
            const config = STATUS_CONFIG[sub.status]
            return (
              <div key={sub.subjectId} className="bg-white rounded-xl border border-gray-100 p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">{sub.subjectName}</p>
                      {sub.status !== 'safe' && config.icon}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{sub.subjectCode}</p>
                  </div>
                  <div className="text-right">
                    <p className={cn('text-xl font-bold', config.text)}>{sub.percentage}%</p>
                    <p className="text-xs text-gray-400">{sub.attended}/{sub.total}</p>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', config.bar)}
                    style={{ width: `${sub.percentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', config.bg, config.text)}>
                    {config.label}
                  </span>
                  {sub.percentage < 75 && (
                    <span className="text-xs text-gray-500">
                      Need {Math.max(0, Math.ceil((75 * sub.total - sub.attended * 100) / 25))} more classes
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Thresholds */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
        <p className="text-sm font-semibold text-gray-700 mb-2">Attendance Thresholds</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { range: '≥ 75%', label: 'Safe', color: 'text-emerald-600 bg-emerald-50' },
            { range: '65–74%', label: 'Warning', color: 'text-amber-600 bg-amber-50' },
            { range: '< 65%', label: 'Critical', color: 'text-red-600 bg-red-50' },
          ].map((t) => (
            <div key={t.label} className={cn('text-center p-3 rounded-lg', t.color)}>
              <p className="text-sm font-bold">{t.range}</p>
              <p className="text-xs font-medium mt-0.5">{t.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent records */}
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="px-4 py-3 border-b border-gray-50">
          <span className="text-sm font-semibold text-gray-700">Recent Attendance History</span>
        </div>
        <div className="divide-y divide-gray-50">
          {recentRecords.map((record, i) => {
            const subject = MOCK_SUBJECTS.find((s) => s.id === record.subject_id)
            return (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <div className={cn('w-2 h-2 rounded-full flex-shrink-0', record.status === 'present' ? 'bg-emerald-500' : record.status === 'late' ? 'bg-amber-500' : 'bg-red-500')} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 truncate">{subject?.name ?? record.subject_id}</p>
                  <p className="text-xs text-gray-400">{formatDate(record.date)}</p>
                </div>
                <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full capitalize',
                  record.status === 'present' ? 'bg-emerald-50 text-emerald-700' :
                  record.status === 'late' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                )}>
                  {record.status}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
