import { useAuth } from '@/features/auth/AuthContext'
import { getInitials } from '@/lib/utils'
import { Mail, Phone, GraduationCap, Award, BookOpen, Calendar, Shield, Sparkles, CheckCircle2 } from 'lucide-react'

export function StudentProfile() {
  const { user } = useAuth()
  const student = user?.student
  const profile = user?.profile

  const name = profile?.name || 'Firdaus'
  const rollNo = student?.roll_no || 'CS21B003'
  const email = profile?.email || 'firdaus.student@campusai.demo'
  const phone = profile?.phone || '+91 98000 00003'
  const cgpa = student?.cgpa ? Number(student.cgpa).toFixed(2) : '9.10'
  const semester = student?.current_semester || 6
  const section = student?.section || 'A'
  const admissionYear = student?.admission_year || 2021
  const graduationYear = admissionYear + 4

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Student Profile</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Personal information, academic enrollment, and institutional credentials</p>
      </div>

      {/* Main Profile Card */}
      <div className="bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-[var(--border-subtle)]">
          <div className="w-24 h-24 rounded-3xl bg-black text-white dark:bg-white dark:text-black font-extrabold text-3xl flex items-center justify-center shadow-lg">
            {getInitials(name)}
          </div>
          <div className="space-y-1.5 text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">{name}</h2>
              <span className="mono-pill">
                <CheckCircle2 className="w-3 h-3" /> Active Student
              </span>
            </div>
            <p className="text-xs font-mono font-bold text-[var(--text-primary)]">Roll No: {rollNo}</p>
            <p className="text-xs text-[var(--text-secondary)]">Bachelor of Technology · Computer Science & Engineering</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-card-muted)] text-[var(--text-primary)] border border-[var(--border-strong)]">
                Semester {semester} (Section {section})
              </span>
              <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-card-muted)] text-[var(--text-primary)] border border-[var(--border-strong)]">
                Batch of {admissionYear}–{graduationYear}
              </span>
            </div>
          </div>
        </div>

        {/* Academic Standings */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">Academic Metrics</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] text-[var(--text-muted)] block font-medium">Cumulative CGPA</span>
              <p className="text-xl font-bold text-[var(--text-primary)] font-mono tracking-tight">{cgpa}</p>
              <span className="text-[10px] text-[var(--text-secondary)] font-semibold block">First Class Distinction</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] text-[var(--text-muted)] block font-medium">Admission Year</span>
              <p className="text-xl font-bold text-[var(--text-primary)] font-mono tracking-tight">{admissionYear}</p>
              <span className="text-[10px] text-[var(--text-muted)] block">Regular Intake</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] text-[var(--text-muted)] block font-medium">Graduation Year</span>
              <p className="text-xl font-bold text-[var(--text-primary)] font-mono tracking-tight">{graduationYear}</p>
              <span className="text-[10px] text-[var(--text-muted)] block">Expected</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] text-[var(--text-muted)] block font-medium">Earned Credits</span>
              <p className="text-xl font-bold text-[var(--text-primary)] font-mono tracking-tight">122 / 160</p>
              <span className="text-[10px] text-[var(--text-secondary)] block font-semibold">On Track</span>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">Contact & Verified Credentials</h3>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-[var(--text-muted)] block">Institutional Email</span>
                <span className="font-semibold text-[var(--text-primary)] truncate block font-mono">{email}</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                <Phone className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-[var(--text-muted)] block">Phone Number</span>
                <span className="font-semibold text-[var(--text-primary)] truncate block font-mono">{phone}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
