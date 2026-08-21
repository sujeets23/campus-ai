import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, GraduationCap, BookOpen, Building2, Library,
  Calendar, Briefcase, FileText, Settings, Plus,
  Sparkles, CheckCircle2, ArrowUpRight
} from 'lucide-react'
import {
  MOCK_PROFILES, MOCK_STUDENTS, MOCK_FACULTY, MOCK_DEPARTMENTS,
  MOCK_SUBJECTS, MOCK_EVENTS, MOCK_PLACEMENTS
} from '@/lib/mockData'

export function AdminDashboard() {
  const [quickActionModal, setQuickActionModal] = useState<string | null>(null)
  const [successToast, setSuccessToast] = useState<string | null>(null)

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bento Banner */}
      <div className="bento-card p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="o-cite">
                <span className="green-dot" />
                Root Authority
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)]">INSTITUTIONAL LEVEL · FULL PERMISSIONS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Campus AI <span className="font-serif-italic font-normal">Super Admin</span> Console
            </h1>
            <p className="text-xs text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Super administration console. Manage university departments, courses, faculty appointments, student directories, placement statistics, and global system configurations.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-center min-w-[100px]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Total Users</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{MOCK_PROFILES.length}</span>
              <span className="text-[10px] text-[var(--text-secondary)] font-medium block">All Roles</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-center min-w-[100px]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Server Uptime</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">99.98%</span>
              <span className="text-[10px] text-[var(--text-muted)] font-medium block">Node Healthy</span>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Quick Actions */}
      <div className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-muted)] block">System Orchestration:</span>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/users"
            className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-full text-xs font-bold flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Users className="w-3.5 h-3.5" />
            + Manage Users
          </Link>
          <Link
            to="/admin/students"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Add Student
          </Link>
          <Link
            to="/admin/faculty"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Add Faculty
          </Link>
          <Link
            to="/admin/departments"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Add Department
          </Link>
          <Link
            to="/admin/courses"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Add Course
          </Link>
          <Link
            to="/admin/announcements"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Campus Broadcast
          </Link>
        </div>
      </div>

      {/* 8 Stats Overview Bento Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link to="/admin/students" className="bento-card p-5 space-y-2 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Total Students</span>
            <GraduationCap className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{MOCK_STUDENTS.length * 280}</p>
          <span className="text-[10px] text-[var(--text-secondary)] font-medium">98.2% Enrolled</span>
        </Link>

        <Link to="/admin/faculty" className="bento-card p-5 space-y-2 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Total Faculty</span>
            <BookOpen className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{MOCK_FACULTY.length * 14}</p>
          <span className="text-[10px] text-[var(--text-muted)] font-medium">Across all schools</span>
        </Link>

        <Link to="/admin/departments" className="bento-card p-5 space-y-2 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Departments</span>
            <Building2 className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{MOCK_DEPARTMENTS.length}</p>
          <span className="text-[10px] text-[var(--text-muted)] font-medium">Active wings</span>
        </Link>

        <Link to="/admin/courses" className="bento-card p-5 space-y-2 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Courses Offered</span>
            <Library className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{MOCK_SUBJECTS.length * 6}</p>
          <span className="text-[10px] text-[var(--text-muted)] font-medium">UG & PG Syllabi</span>
        </Link>

        <Link to="/admin/events" className="bento-card p-5 space-y-2 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Sanctioned Events</span>
            <Calendar className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{MOCK_EVENTS.length}</p>
          <span className="text-[10px] text-[var(--text-secondary)] font-medium">All approved</span>
        </Link>

        <Link to="/admin/placements" className="bento-card p-5 space-y-2 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Active Jobs</span>
            <Briefcase className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{MOCK_PLACEMENTS.length}</p>
          <span className="text-[10px] text-[var(--text-muted)] font-medium">Recruiting drives</span>
        </Link>

        <Link to="/admin/reports" className="bento-card p-5 space-y-2 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Applications</span>
            <FileText className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">142</p>
          <span className="text-[10px] text-[var(--text-muted)] font-medium">Processed</span>
        </Link>

        <Link to="/admin/settings" className="bento-card p-5 space-y-2 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">System Config</span>
            <Settings className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Active</p>
          <span className="text-[10px] text-[var(--text-muted)] font-medium">Monochrome Node</span>
        </Link>
      </div>
    </div>
  )
}
