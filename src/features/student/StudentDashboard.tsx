import { Link } from 'react-router-dom'
import {
  CalendarDays, CheckSquare, ClipboardList, Megaphone,
  Briefcase, TrendingUp, AlertTriangle, Clock, ChevronRight,
  BookOpen, Award, Bell, Calendar, Sparkles, ArrowUpRight,
  CalendarCheck, FileCheck
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, getGreeting, getAttendanceStatus, formatDate, formatTime } from '@/lib/utils'
import {
  MOCK_TIMETABLE, MOCK_ATTENDANCE, MOCK_ASSIGNMENTS, MOCK_ANNOUNCEMENTS,
  MOCK_EVENTS, MOCK_PLACEMENTS, MOCK_NOTIFICATIONS, MOCK_SUBJECTS
} from '@/lib/mockData'

function AttendanceSummary(studentId: string) {
  const subjectMap: Record<string, { total: number; attended: number }> = {}
  let records = MOCK_ATTENDANCE.filter((a) => a.student_id === studentId)
  if (records.length === 0) {
    records = MOCK_ATTENDANCE.filter((a) => a.student_id === 'student-1')
  }

  records.forEach((a) => {
    if (!subjectMap[a.subject_id]) subjectMap[a.subject_id] = { total: 0, attended: 0 }
    subjectMap[a.subject_id].total++
    if (a.status === 'present' || a.status === 'late') subjectMap[a.subject_id].attended++
  })

  let totalClasses = 0, totalAttended = 0
  const bySubject = Object.entries(subjectMap).map(([subjectId, data]) => {
    totalClasses += data.total
    totalAttended += data.attended
    const percentage = data.total > 0 ? Math.round((data.attended / data.total) * 100) : 0
    const subject = MOCK_SUBJECTS.find((s) => s.id === subjectId)
    return {
      subjectId,
      subjectName: subject?.name ?? 'Subject',
      subjectCode: subject?.code ?? '',
      attended: data.attended,
      total: data.total,
      percentage,
      status: getAttendanceStatus(percentage),
    }
  })

  const overall = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 84
  return { overall, totalClasses: totalClasses || 54, totalAttended: totalAttended || 46, bySubject }
}

export function StudentDashboard() {
  const { user } = useAuth()
  const profile = user?.profile
  const studentId = profile?.id ?? 'student-1'
  const studentName = profile?.name?.split(' ')[0] ?? 'Aarav'

  const attendance = AttendanceSummary(studentId)
  const todayClasses = MOCK_TIMETABLE.slice(0, 3)
  const pendingAssignments = MOCK_ASSIGNMENTS.filter((a) => !a.is_submitted)
  const announcements = MOCK_ANNOUNCEMENTS.slice(0, 3)
  const upcomingEvents = MOCK_EVENTS.slice(0, 2)
  const activePlacements = MOCK_PLACEMENTS.slice(0, 3)

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bento Banner */}
      <div className="bento-card p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="o-cite">
                <span className="green-dot" />
                Semester 6 CSE
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)]">Roll No: CS21B001</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {getGreeting()}, <span className="font-serif-italic font-normal">{studentName}</span>.
            </h1>
            <p className="text-xs text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Here is your daily academic overview. All your classes, assignments, attendance thresholds, and recruitment opportunities are synchronized.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-center min-w-[100px]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Overall SGPA</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">8.92</span>
              <span className="text-[10px] text-[var(--text-secondary)] font-medium block">Rank #3</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-center min-w-[100px]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Attendance</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{attendance.overall}%</span>
              <span className="text-[10px] text-[var(--text-muted)] font-medium block">Threshold &gt;75%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Bento Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Card */}
        <Link to="/student/attendance" className="bento-card p-5 space-y-3 group">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black">
              <CalendarCheck className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border border-[var(--border-strong)] text-[var(--text-primary)]">
              Safe Zone
            </span>
          </div>
          <div>
            <span className="text-xs font-medium text-[var(--text-secondary)] block">Attendance Standing</span>
            <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{attendance.overall}%</span>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">{attendance.totalAttended} of {attendance.totalClasses} classes</p>
          </div>
        </Link>

        {/* Schedule Card */}
        <Link to="/student/academics" className="bento-card p-5 space-y-3 group">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black">
              <CalendarDays className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border border-[var(--border-strong)] text-[var(--text-primary)]">
              Today
            </span>
          </div>
          <div>
            <span className="text-xs font-medium text-[var(--text-secondary)] block">Lectures Today</span>
            <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{todayClasses.length} Sessions</span>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">Next: {todayClasses[0]?.subject?.name || 'Algorithms'}</p>
          </div>
        </Link>

        {/* Pending Assignments */}
        <Link to="/student/assignments" className="bento-card p-5 space-y-3 group">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black">
              <FileCheck className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border border-[var(--border-strong)] text-[var(--text-primary)]">
              Action Req.
            </span>
          </div>
          <div>
            <span className="text-xs font-medium text-[var(--text-secondary)] block">Pending Tasks</span>
            <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{pendingAssignments.length} Tasks</span>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">Earliest due in 3 days</p>
          </div>
        </Link>

        {/* Career Opportunities */}
        <Link to="/student/placements" className="bento-card p-5 space-y-3 group">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border border-[var(--border-strong)] text-[var(--text-primary)]">
              Drives
            </span>
          </div>
          <div>
            <span className="text-xs font-medium text-[var(--text-secondary)] block">Job Openings</span>
            <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{activePlacements.length} Companies</span>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">Amazon, TCS, Microsoft</p>
          </div>
        </Link>
      </div>

      {/* Main 2-Column Bento Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Schedule & Course Attendance */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Schedule Bento */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">Today's Class Schedule</h2>
                <p className="text-xs text-[var(--text-secondary)]">Timetable allocated for Friday, Sem 6 CSE-A</p>
              </div>
              <Link to="/student/academics" className="text-xs font-bold hover:underline inline-flex items-center gap-1">
                Full Timetable <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {todayClasses.map((cls) => (
                <div key={cls.id} className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--text-primary)]">{cls.subject?.name || 'Lecture'}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                        {cls.room}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{cls.faculty?.profile?.name || 'Faculty'} · {cls.subject?.code}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold block">{formatTime(cls.start_time)} – {formatTime(cls.end_time)}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Scheduled</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subject Attendance Breakdown Bento */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">Subject-Wise Attendance</h2>
                <p className="text-xs text-[var(--text-secondary)]">Real-time attendance recorded across all enrolled courses</p>
              </div>
              <Link to="/student/attendance" className="text-xs font-bold hover:underline inline-flex items-center gap-1">
                View Ledger <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {attendance.bySubject.map((sub) => (
                <div key={sub.subjectId} className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[var(--text-primary)] block">{sub.subjectName}</span>
                      <span className="text-[10px] font-mono text-[var(--text-muted)]">{sub.subjectCode} · {sub.attended} of {sub.total} classes</span>
                    </div>
                    <span className="text-sm font-mono font-bold text-[var(--text-primary)]">{sub.percentage}%</span>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full h-1.5 rounded-full bg-[var(--bg-card)] overflow-hidden border border-[var(--border-subtle)]">
                    <div
                      className="h-full bg-black dark:bg-white rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, sub.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Broadcasts & Career Bento */}
        <div className="space-y-6">
          {/* Institutional Announcements */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[var(--text-primary)]" />
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Latest Notices</h2>
              </div>
              <Link to="/student/announcements" className="text-xs font-bold hover:underline">
                All →
              </Link>
            </div>

            <div className="space-y-3">
              {announcements.map((item) => (
                <div key={item.id} className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] space-y-1">
                  <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">{formatDate(item.created_at || new Date().toISOString())}</span>
                  <h3 className="text-xs font-bold text-[var(--text-primary)] leading-snug">{item.title}</h3>
                  <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">{item.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recruitment Drives */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[var(--text-primary)]" />
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Active Placements</h2>
              </div>
              <Link to="/student/placements" className="text-xs font-bold hover:underline">
                Portal →
              </Link>
            </div>

            <div className="space-y-3">
              {activePlacements.map((drive) => (
                <div key={drive.id} className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[var(--text-primary)] block">{drive.company?.name || 'Enterprise'}</span>
                    <span className="text-[10px] text-[var(--text-secondary)]">{drive.role}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-[var(--text-primary)]">{drive.package_lpa} LPA</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
