import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from './AuthContext'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import {
  Sparkles, Lock, Mail, Eye, EyeOff,
  ArrowRight, UserPlus, X, ShieldCheck,
  GraduationCap, Cpu, BarChart3, Users
} from 'lucide-react'
import type { UserRole } from '@/types'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginForm = z.infer<typeof loginSchema>

const FEATURES = [
  { icon: Cpu, label: 'AI Assistant', desc: 'Powered by Gemini' },
  { icon: GraduationCap, label: 'Academics', desc: 'Courses & timetables' },
  { icon: BarChart3, label: 'Analytics', desc: 'Real-time insights' },
  { icon: Users, label: 'Placements', desc: 'Corporate drives' },
]

export function LoginPage() {
  const { login, registerAccount } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  // Registration Modal State
  const [showRegisterModal, setShowRegisterModal] = useState(false)
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regRole, setRegRole] = useState<UserRole>('student')
  const [regError, setRegError] = useState<string | null>(null)
  const [regSuccess, setRegSuccess] = useState<string | null>(null)
  const [regLoading, setRegLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  })

  const onSubmit = async (data: LoginForm) => {
    setAuthError(null)
    const result = await login(data.email, data.password)
    if (result.error) {
      setAuthError(result.error)
      return
    }
    navigate('/', { replace: true })
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setRegError(null)
    setRegSuccess(null)
    setRegLoading(true)

    const res = await registerAccount(regName, regEmail, regPassword, regRole)
    setRegLoading(false)
    if (res.error) {
      setRegError(res.error)
      return
    }

    setRegSuccess('Account created! Signing you in...')
    setTimeout(() => {
      setShowRegisterModal(false)
      navigate('/', { replace: true })
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">

      {/* Header */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-extrabold tracking-tight block leading-none">CAMPUS.AI</span>
            <span className="text-[10px] text-[var(--text-muted)] font-mono uppercase leading-none">Institutional Suite</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setShowRegisterModal(true)}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] text-[var(--text-primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Register</span>
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20">

        {/* Left: Hero */}
        <div className="flex-1 space-y-7 max-w-lg text-center lg:text-left">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-secondary)] text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Secure Institutional Access · AES-256</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
              Empowering<br />
              <span className="font-serif-italic font-normal">intelligence</span><br />
              for modern education.
            </h1>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-md mx-auto lg:mx-0">
              A unified campus management platform connecting students, faculty, and administrators through AI-powered tools and real-time data.
            </p>
          </div>

          {/* Feature Pillars */}
          <div className="grid grid-cols-2 gap-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <div key={feat.label} className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold block leading-none">{feat.label}</span>
                    <span className="text-[10px] text-[var(--text-muted)] leading-none">{feat.desc}</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Attribution */}
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
            Developed by{' '}
            <strong className="text-[var(--text-secondary)]">
              Sujeet, Daksh, Firdaus, Neha, Dhiraj, Arsh, Prathamesh, Shreya, Srushti
            </strong>
          </p>
        </div>

        {/* Right: Login Card */}
        <div className="w-full max-w-sm">
          <div className="p-7 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-strong)] space-y-6" style={{ boxShadow: '0 12px 40px -8px rgba(0,0,0,0.08)' }}>

            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">Secure Access</span>
              <h2 className="text-2xl font-bold tracking-tight">Sign In</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Use your institutional email and password.
              </p>
            </div>

            {authError && (
              <div className="p-3.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs font-semibold text-[var(--text-primary)]">
                ⚠ {authError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-primary)]">Institutional Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    {...register('email')}
                    type="email"
                    autoComplete="email"
                    placeholder="you@campusai.edu"
                    className="w-full pl-10 pr-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                  />
                </div>
                {errors.email && <p className="text-[11px] font-semibold text-red-600 dark:text-red-400">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-primary)]">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-3 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-[11px] font-semibold text-red-600 dark:text-red-400">{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-2xl bg-black hover:bg-neutral-900 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-black text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer mt-1"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In to Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <button
                onClick={() => setShowRegisterModal(true)}
                className="text-xs font-bold text-[var(--text-primary)] hover:underline cursor-pointer"
              >
                Create Account →
              </button>
              <span className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white" />
                SSL 256-Bit
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Registration Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md p-7 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-strong)] space-y-4 relative" style={{ boxShadow: '0 20px 60px -10px rgba(0,0,0,0.3)' }}>
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h3 className="text-lg font-bold">Register Account</h3>
                <p className="text-xs text-[var(--text-secondary)]">Create a new institutional profile</p>
              </div>
              <button onClick={() => setShowRegisterModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {regError && (
              <div className="p-3 rounded-xl border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)]">⚠ {regError}</div>
            )}
            {regSuccess && (
              <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-xs font-semibold">✓ {regSuccess}</div>
            )}

            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold block mb-1">Full Name</label>
                <input
                  type="text" required placeholder="e.g. Rahul Verma"
                  value={regName} onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Email Address</label>
                <input
                  type="email" required placeholder="name@campusai.edu"
                  value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Password</label>
                <input
                  type="password" required minLength={6} placeholder="••••••••"
                  value={regPassword} onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Role</label>
                <select
                  value={regRole} onChange={(e) => setRegRole(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty Member</option>
                  <option value="placement_officer">Placement Officer</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                <button type="button" onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={regLoading}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-black text-white dark:bg-white dark:text-black hover:opacity-90 disabled:opacity-50 cursor-pointer flex items-center gap-1.5">
                  {regLoading ? <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : null}
                  Create & Sign In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)]">
        <p>Developed by <strong className="text-[var(--text-secondary)]">Sujeet, Daksh, Firdaus, Neha, Dhiraj, Arsh, Prathamesh, Shreya, Srushti</strong></p>
        <span className="font-mono text-[11px]">Campus AI · Institutional Suite</span>
      </footer>
    </div>
  )
}
