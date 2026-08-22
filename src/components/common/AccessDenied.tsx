import { ShieldAlert, ArrowLeft, Home, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'

export function AccessDenied() {
  const navigate = useNavigate()
  const { role, logout } = useAuth()

  const getDashboardPath = () => {
    switch (role) {
      case 'student':
        return '/student/dashboard'
      case 'faculty':
        return '/faculty/dashboard'
      case 'admin':
        return '/admin/dashboard'
      case 'placement_officer':
        return '/placement/dashboard'
      default:
        return '/login'
    }
  }

  const roleLabels: Record<string, string> = {
    student: 'Student Portal',
    faculty: 'Faculty Portal',
    admin: 'Admin Console',
    placement_officer: 'Placement Portal',
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6 text-[var(--text-primary)] relative overflow-hidden">
      <div className="relative max-w-md w-full bento-card p-8 shadow-2xl text-center space-y-6">
        <div className="w-16 h-16 bg-[var(--bg-card-muted)] border border-[var(--border-strong)] rounded-2xl flex items-center justify-center mx-auto text-[var(--text-primary)]">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="mono-pill text-xs">
            HTTP 403 • Forbidden
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Access Denied</h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            You do not have permission to view or execute actions on this page. Your account is logged in as{' '}
            <span className="font-semibold text-[var(--text-primary)] capitalize">
              {role ? role.replace('_', ' ') : 'Unknown'}
            </span>.
          </p>
        </div>

        <div className="p-4 bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] rounded-2xl text-xs text-[var(--text-secondary)] text-left space-y-1">
          <p className="font-medium text-[var(--text-primary)]">Why am I seeing this?</p>
          <p>Campus AI strictly partitions Administrative, Faculty, Placement, and Student environments according to role permissions.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => navigate(getDashboardPath())}
            className="mono-btn-primary flex-1 justify-center"
          >
            <Home className="w-4 h-4" />
            Go to {role ? (roleLabels[role] || 'My Dashboard') : 'Login'}
          </button>
          <button
            onClick={() => navigate(-1)}
            className="mono-btn-secondary justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>

        <div className="pt-2 border-t border-[var(--border-subtle)]">
          <button
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign in with a different account
          </button>
        </div>
      </div>
    </div>
  )
}
