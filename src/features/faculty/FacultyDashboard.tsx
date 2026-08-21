import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays, Users, ClipboardCheck, Megaphone,
  BookOpen, Plus, CheckSquare, Clock, ArrowUpRight,
  FileCheck, CalendarCheck, Sparkles, CheckCircle2
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { getGreeting, formatDate, formatTime } from '@/lib/utils'
import {
  MOCK_SUBJECTS, MOCK_ASSIGNMENTS, MOCK_TIMETABLE,
  MOCK_ANNOUNCEMENTS
} from '@/lib/mockData'

export function FacultyDashboard() {
  const { user } = useAuth()
  const profile = user?.profile
  const facultyName = profile?.name ?? 'Dr. Priya Nair'
  const todayClasses = MOCK_TIMETABLE.slice(0, 3)
  const pendingAssignments = MOCK_ASSIGNMENTS.filter((a) => !a.is_submitted)
  const announcements = MOCK_ANNOUNCEMENTS.slice(0, 3)

  // Quick Action State
  const [quickActionModal, setQuickActionModal] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const handleActionComplete = (msg: string) => {
    setQuickActionModal(null)
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bento Banner */}
      <div className="bento-card p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="o-cite">
                <span className="green-dot" />
                Department of Computer Science
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)]">FAC-001 · Professor</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {getGreeting()}, <span className="font-serif-italic font-normal">{facultyName}</span>.
            </h1>
            <p className="text-xs text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Academic operations dashboard. Record daily attendance, grade assignments, publish courseware modules, and broadcast notices to enrolled sections.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-center min-w-[100px]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Today's Sessions</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{todayClasses.length}</span>
              <span className="text-[10px] text-[var(--text-secondary)] font-medium block">All Allocated</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-center min-w-[100px]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Total Students</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">186</span>
              <span className="text-[10px] text-[var(--text-muted)] font-medium block">3 Sections</span>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {toastMessage}
        </div>
      )}

      {/* 5 Faculty Quick Actions */}
      <div className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-muted)] block">Faculty Actions:</span>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/faculty/attendance"
            className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-full text-xs font-bold flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            + Mark Attendance
          </Link>
          <Link
            to="/faculty/assignments"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Create Assignment
          </Link>
          <Link
            to="/faculty/announcements"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Post Announcement
          </Link>
          <Link
            to="/faculty/resources"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Upload Courseware
          </Link>
          <Link
            to="/faculty/events"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Propose Event
          </Link>
        </div>
      </div>

      {/* 4 Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/faculty/attendance" className="bento-card p-5 space-y-2 group">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Today's Classes</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{todayClasses.length} Sessions</p>
          <p className="text-[11px] text-[var(--text-muted)]">Next: CS601 in Lab 3</p>
        </Link>
        <Link to="/faculty/assignments" className="bento-card p-5 space-y-2 group">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Assignments Active</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{pendingAssignments.length}</p>
          <p className="text-[11px] text-[var(--text-muted)]">48 Submissions to grade</p>
        </Link>
        <Link to="/faculty/students" className="bento-card p-5 space-y-2 group">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Enrolled Students</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">186</p>
          <p className="text-[11px] text-[var(--text-muted)]">Average Attendance: 88%</p>
        </Link>
        <div className="bento-card p-5 space-y-2">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Active Courses</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">3</p>
          <p className="text-[11px] text-[var(--text-muted)]">Semester 6</p>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Lectures */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">Your Schedule Today</h2>
                <p className="text-xs text-[var(--text-secondary)]">Assigned theory & lab hours for Friday</p>
              </div>
              <Link to="/faculty/courses" className="text-xs font-bold hover:underline inline-flex items-center gap-1">
                View Timetable <ArrowUpRight className="w-3.5 h-3.5" />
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
                    <p className="text-xs text-[var(--text-secondary)]">{cls.subject?.code} · Section A (62 Students)</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold block">{formatTime(cls.start_time)} – {formatTime(cls.end_time)}</span>
                    <Link
                      to="/faculty/attendance"
                      className="text-[11px] font-bold underline"
                    >
                      Record Attendance →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Assigned Courses */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">Assigned Course Modules</h2>
                <p className="text-xs text-[var(--text-secondary)]">Active subjects under your instruction</p>
              </div>
              <Link to="/faculty/courses" className="text-xs font-bold hover:underline inline-flex items-center gap-1">
                All Modules <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {MOCK_SUBJECTS.slice(0, 3).map((course) => (
                <div key={course.id} className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--text-primary)]">{course.name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                        {course.code}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{course.credits} Credits · 3 Modules Published</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-[var(--text-primary)] block">64 Enrolled</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Attendance: 91%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Notices */}
        <div className="space-y-6">
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Faculty Notices</h2>
              <Link to="/faculty/announcements" className="text-xs font-bold hover:underline">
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
        </div>
      </div>
    </div>
  )
}
