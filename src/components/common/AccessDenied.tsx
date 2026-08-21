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
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-slate-100 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-md w-full bg-slate-900/80 border border-slate-800 backdrop-blur-xl rounded-2xl p-8 shadow-2xl text-center space-y-6">
        <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-center mx-auto text-rose-500 shadow-inner">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/20">
            HTTP 403 • Forbidden
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Access Denied</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            You do not have permission to view or execute actions on this page. Your account is logged in as{' '}
            <span className="font-semibold text-slate-200 capitalize">
              {role ? role.replace('_', ' ') : 'Unknown'}
            </span>.
          </p>
        </div>

        <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-400 text-left space-y-1">
          <p className="font-medium text-slate-300">Why am I seeing this?</p>
          <p>Campus AI strictly partitions Administrative, Faculty, Placement, and Student environments according to role permissions.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => navigate(getDashboardPath())}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98]"
          >
            <Home className="w-4 h-4" />
            Go to {role ? (roleLabels[role] || 'My Dashboard') : 'Login'}
          </button>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-xl transition-all active:scale-[0.98]"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>

        <div className="pt-2 border-t border-slate-800/80">
          <button
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign in with a different account
          </button>
        </div>
      </div>
    </div>
  )
}
