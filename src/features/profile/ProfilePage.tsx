import { useAuth } from '@/features/auth/AuthContext'
import { getInitials } from '@/lib/utils'
import { Mail, Phone, GraduationCap, Building2, ShieldCheck } from 'lucide-react'

export function ProfilePage() {
  const { user } = useAuth()
  const profile = user?.profile
  const student = user?.student
  const faculty = user?.faculty

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">User Profile</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Manage your identity and institutional records</p>
      </div>

      <div className="bento-card p-6 shadow-sm space-y-6">
        {/* Avatar & Role Header */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-[var(--border-subtle)]">
          <div className="w-20 h-20 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center text-2xl font-bold border border-[var(--border-strong)]">
            {getInitials(profile?.name || 'User')}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">{profile?.name}</h2>
            <p className="text-xs text-[var(--text-muted)] font-mono">{profile?.email}</p>
            <span className="mono-pill text-xs font-mono uppercase tracking-wider mt-1">
              {profile?.role?.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Academic / Role Details */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl space-y-1 border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Mail className="w-4 h-4 text-[var(--text-muted)]" />
              <span>Official Email</span>
            </div>
            <p className="text-sm font-semibold text-[var(--text-primary)] font-mono">{profile?.email}</p>
          </div>

          <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl space-y-1 border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Phone className="w-4 h-4 text-[var(--text-muted)]" />
              <span>Phone Contact</span>
            </div>
            <p className="text-sm font-semibold text-[var(--text-primary)] font-mono">{profile?.phone || '+91 98765 43210'}</p>
          </div>

          {student && (
            <>
              <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl space-y-1 border border-[var(--border-subtle)]">
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <GraduationCap className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>Roll Number / ID</span>
                </div>
                <p className="text-sm font-bold font-mono text-[var(--text-primary)]">{student.roll_no}</p>
              </div>

              <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl space-y-1 border border-[var(--border-subtle)]">
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <Building2 className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>Department & Semester</span>
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {student.department?.name} (Sem {student.current_semester} - Sec {student.section})
                </p>
              </div>
            </>
          )}

          {faculty && (
            <>
              <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl space-y-1 border border-[var(--border-subtle)]">
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <Building2 className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>Designation & Dept</span>
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {faculty.designation}, {faculty.department?.name}
                </p>
              </div>

              <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl space-y-1 border border-[var(--border-subtle)]">
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>Specialization</span>
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{faculty.specialization}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
