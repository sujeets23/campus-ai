import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Briefcase,
  ChevronRight,
  BookOpen,
  Award,
  Bell,
  Calendar,
  Sparkles,
  ArrowUpRight,
  CalendarCheck,
  FileCheck,
  CheckCircle2,
  Megaphone,
  TrendingUp,
  Clock,
  MapPin,
  User,
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { getGreeting, formatDate, formatTime } from '@/lib/utils'
import { timetableService } from '@/services/timetableService'
import { announcementService } from '@/services/announcementService'
import { placementService } from '@/services/placementService'
import { assignmentService } from '@/services/assignmentService'
import { attendanceService } from '@/services/attendanceService'
import type { TimetableEntry, Announcement, Placement, Assignment, AttendanceSummary } from '@/types'

export function StudentDashboard() {
  const { user } = useAuth()
  const profile = user?.profile
  const student = user?.student
  const studentId = student?.id || profile?.id || 'student-1'
  const displayName = profile?.name || 'Firdaus'
  const firstName = displayName.split(' ')[0]
  const rollNo = student?.roll_no || 'CS21B003'
  const cgpa = student?.cgpa ? Number(student.cgpa).toFixed(2) : '9.10'
  const semester = student?.current_semester || 6
  const section = student?.section || 'A'

  const [todayClasses, setTodayClasses] = useState<TimetableEntry[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [activePlacements, setActivePlacements] = useState<Placement[]>([])
  const [pendingAssignments, setPendingAssignments] = useState<Assignment[]>([])
  const [attendance, setAttendance] = useState<AttendanceSummary>({
    overall_percentage: 88,
    total_classes: 64,
    attended: 57,
    by_subject: [],
  })

  useEffect(() => {
    async function loadDashboard() {
      const now = new Date()
      const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay()

      const [tt, anns, plcs, assigns, att] = await Promise.all([
        timetableService.getTimetableForSection(section),
        announcementService.getAnnouncements(),
        placementService.getPlacements(),
        assignmentService.getAssignments(),
        attendanceService.getStudentAttendanceSummary(studentId),
      ])

      const today = tt
        .filter((t) => t.day_of_week === dayOfWeek && !t.is_deleted)
        .sort((a, b) => a.start_time.localeCompare(b.start_time))

      setTodayClasses(today)
      setAnnouncements(anns.slice(0, 3))
      setActivePlacements(plcs.slice(0, 3))
      setPendingAssignments(assigns.slice(0, 3))
      setAttendance(att)
    }

    loadDashboard()
  }, [section, studentId])

  // Live Ongoing / Next class
  const now = new Date()
  const nowMins = now.getHours() * 60 + now.getMinutes()
  const ongoingClass = todayClasses.find((cls) => {
    const [sh, sm] = cls.start_time.split(':').map(Number)
    const [eh, em] = cls.end_time.split(':').map(Number)
    return nowMins >= sh * 60 + sm && nowMins < eh * 60 + em && cls.status !== 'cancelled'
  })
  const nextClass = todayClasses.find((cls) => {
    const [sh, sm] = cls.start_time.split(':').map(Number)
    return sh * 60 + sm > nowMins && cls.status !== 'cancelled'
  })

  return (
    <div className="space-y-6 pb-12 text-left animate-in fade-in duration-200">
      {/* Header Bento Banner */}
      <div className="bento-card p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative z-10">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono-pill">
                <span className="green-dot" />
                Semester {semester} CSE (Sec {section})
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] px-2.5 py-0.5 rounded-full">
                Roll No: {rollNo}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              {getGreeting()}, <span className="font-serif-italic font-normal">{firstName}</span>.
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Welcome back to your academic cockpit. Here is your live timetable, attendance standing, and corporate recruitment opportunities.
            </p>
          </div>

          {/* Quick Academic Metrics Bar */}
          <div className="flex items-center gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-center min-w-[110px] shadow-sm">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">CGPA Standing</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight font-mono">{cgpa}</span>
              <span className="text-[10px] text-[var(--text-secondary)] font-semibold block">Top 5% Rank</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-center min-w-[110px] shadow-sm">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Attendance</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight font-mono">{attendance.overall_percentage}%</span>
              <span className="text-[10px] text-[var(--text-secondary)] font-medium block">Threshold &gt;75%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Bento Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Card */}
        <Link to="/student/attendance" className="bento-card p-5 space-y-3 group hover:border-[var(--border-strong)]">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
              <CalendarCheck className="w-4 h-4" />
            </div>
            <span className="mono-pill text-[10px]">Safe Zone</span>
          </div>
          <div>
            <span className="text-xs font-medium text-[var(--text-secondary)] block">Attendance Standing</span>
            <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight font-mono">{attendance.overall_percentage}%</span>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">{attendance.attended}/{attendance.total_classes} Classes Attended</p>
          </div>
        </Link>

        {/* Timetable Card */}
        <Link to="/student/timetable" className="bento-card p-5 space-y-3 group hover:border-[var(--border-strong)]">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
              <CalendarDays className="w-4 h-4" />
            </div>
            <span className="mono-pill text-[10px]">Today</span>
          </div>
          <div>
            <span className="text-xs font-medium text-[var(--text-secondary)] block">Scheduled Today</span>
            <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight font-mono">{todayClasses.length} Lectures</span>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">{ongoingClass ? '1 Class Live Now' : nextClass ? `Next at ${formatTime(nextClass.start_time)}` : 'Completed today'}</p>
          </div>
        </Link>

        {/* Pending Tasks */}
        <Link to="/student/assignments" className="bento-card p-5 space-y-3 group hover:border-[var(--border-strong)]">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
              <FileCheck className="w-4 h-4" />
            </div>
            <span className="mono-pill text-[10px]">Active</span>
          </div>
          <div>
            <span className="text-xs font-medium text-[var(--text-secondary)] block">Pending Tasks</span>
            <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight font-mono">{pendingAssignments.length} Tasks</span>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">Course deliverables</p>
          </div>
        </Link>

        {/* Career Opportunities */}
        <Link to="/student/placements" className="bento-card p-5 space-y-3 group hover:border-[var(--border-strong)]">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="mono-pill text-[10px]">Hiring</span>
          </div>
          <div>
            <span className="text-xs font-medium text-[var(--text-secondary)] block">Open Drives</span>
            <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight font-mono">{activePlacements.length} Companies</span>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">Active recruitment</p>
          </div>
        </Link>
      </div>

      {/* Main 2-Column Bento Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Schedule */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Schedule Bento */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">Today's Class Schedule</h2>
                <p className="text-xs text-[var(--text-secondary)]">Timetable for Section {section}, Sem {semester}</p>
              </div>
              <Link to="/student/timetable" className="text-xs font-bold text-[var(--text-primary)] hover:underline inline-flex items-center gap-1">
                Full Timetable <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {todayClasses.length === 0 ? (
                <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                  No classes scheduled for today. Enjoy your day!
                </div>
              ) : (
                todayClasses.map((cls) => {
                  const [sh, sm] = cls.start_time.split(':').map(Number)
                  const [eh, em] = cls.end_time.split(':').map(Number)
                  const isLive = nowMins >= sh * 60 + sm && nowMins < eh * 60 + em

                  return (
                    <div
                      key={cls.id}
                      className={`p-4 rounded-2xl bg-[var(--bg-card-muted)] border transition-all flex items-center justify-between ${
                        isLive ? 'border-emerald-500 ring-1 ring-emerald-500/30 bg-emerald-500/5' : 'border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[var(--text-primary)]">{cls.subject?.name || 'Lecture'}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                            {cls.room}
                          </span>
                          {isLive && (
                            <span className="mono-pill text-[9px] bg-emerald-500/20 text-emerald-500 font-bold border-emerald-500/40">
                              LIVE
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">{cls.faculty?.profile?.name || 'Faculty'} · {cls.subject?.code}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-mono font-bold block text-[var(--text-primary)]">{formatTime(cls.start_time)} – {formatTime(cls.end_time)}</span>
                        <span className="text-[10px] text-[var(--text-muted)] font-mono font-semibold">Scheduled</span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Announcements */}
        <div className="space-y-6">
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">Announcements</h2>
                <p className="text-xs text-[var(--text-secondary)]">Campus updates & notices</p>
              </div>
              <Link to="/student/announcements" className="text-xs font-bold text-[var(--text-primary)] hover:underline inline-flex items-center gap-1">
                View All <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {announcements.map((ann) => (
                <div key={ann.id} className="p-3.5 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="mono-pill text-[9px] uppercase font-bold">{ann.category}</span>
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      {ann.published_at ? formatDate(ann.published_at) : 'Recent'}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)] line-clamp-1">{ann.title}</h4>
                  <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">{ann.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
