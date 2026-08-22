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
  GraduationCap, Cpu, BarChart3, Users,
  CheckCircle2, UserCheck, Briefcase, Building2
} from 'lucide-react'
import type { UserRole } from '@/types'

const loginSchema = z.object({
  email: z.string().min(1, 'Please enter an email or username'),
  password: z.string().min(1, 'Please enter your password'),
})

type LoginForm = z.infer<typeof loginSchema>

const DEMO_PERSONAS = [
  {
    role: 'Student',
    name: 'Firdaus',
    subtitle: 'Sem 6 · B.Tech CSE (9.1 CGPA)',
    email: 'firdaus.student@campusai.demo',
    icon: GraduationCap,
  },
  {
    role: 'Faculty',
    name: 'Prof. Firdaus',
    subtitle: 'Professor & Senior Researcher',
    email: 'firdaus.faculty@campusai.demo',
    icon: Users,
  },
  {
    role: 'Admin',
    name: 'Sujeet',
    subtitle: 'Principal System Administrator',
    email: 'sujeet@campusai.demo',
    icon: ShieldCheck,
  },
  {
    role: 'Placement',
    name: 'Arsh',
    subtitle: 'Corporate Relations Head',
    email: 'arsh.placement@campusai.demo',
    icon: Briefcase,
  },
]

const ADDITIONAL_PERSONAS = [
  { name: 'Arsh (Student)', email: 'arsh.student@campusai.demo', role: 'Student' },
  { name: 'Daksh (Student)', email: 'daksh.student@campusai.demo', role: 'Student' },
  { name: 'Neha (Student)', email: 'neha.student@campusai.demo', role: 'Student' },
  { name: 'Dr. Neha (Faculty)', email: 'neha.faculty@campusai.demo', role: 'Faculty' },
  { name: 'Dhiraj (Placement)', email: 'dhiraj.placement@campusai.demo', role: 'Placement' },
]

const FEATURES = [
  { icon: Cpu, label: 'AI Assistant', desc: 'Powered by Gemini AI' },
  { icon: GraduationCap, label: 'Academics', desc: 'Live timetables & courses' },
  { icon: BarChart3, label: 'Analytics', desc: 'Real-time attendance & CGPA' },
  { icon: Building2, label: 'Placements', desc: 'Corporate hiring drives' },
]

export function LoginPage() {
  const { login, registerAccount } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [selectedPersonaEmail, setSelectedPersonaEmail] = useState<string | null>(null)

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
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'firdaus.student@campusai.demo', password: 'Demo@1234' }
  })

  const handleSelectPersona = (email: string) => {
    setSelectedPersonaEmail(email)
    setValue('email', email)
    setValue('password', 'Demo@1234')
    setAuthError(null)
  }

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
    }, 800)
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">

      {/* Top Floating Glass Header */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold shadow-md">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-sm font-extrabold tracking-tight block leading-none">CAMPUS.AI</span>
            <span className="text-[10px] text-[var(--text-muted)] font-mono uppercase leading-none">Monochrome Institutional OS</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <button
            onClick={() => setShowRegisterModal(true)}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] text-[var(--text-primary)] transition-all flex items-center gap-1.5 cursor-pointer shadow-sm hover:scale-102"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Create Account</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-14 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-14">

        {/* Left: Hero & Quick Demo Switcher */}
        <div className="flex-1 space-y-6 max-w-xl text-center lg:text-left">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-secondary)] text-xs font-medium shadow-sm">
              <span className="green-dot" />
              <span>Campus Intelligence Platform · Monochrome Edition</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1]">
              Empowering <span className="font-serif-italic font-normal">intelligence</span> for modern education.
            </h1>

            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-lg mx-auto lg:mx-0">
              A synchronized campus management suite connecting students, faculty, corporate placement officers, and institutional administrators with AI workflows.
            </p>
          </div>

          {/* Quick Demo Personas Selector */}
          <div className="bento-card p-4 sm:p-5 space-y-3 text-left">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[var(--text-primary)]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">Quick Demo Profiles</span>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">1-Click Sign In</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEMO_PERSONAS.map((persona) => {
                const Icon = persona.icon
                const isSelected = selectedPersonaEmail === persona.email
                return (
                  <button
                    key={persona.email}
                    type="button"
                    onClick={() => handleSelectPersona(persona.email)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-md scale-[1.02]'
                        : 'bg-[var(--bg-card-muted)] hover:bg-[var(--bg-card-hover)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isSelected ? 'bg-white/20 text-white dark:bg-black/20 dark:text-black' : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold truncate">{persona.name}</span>
                        <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-full border ${
                          isSelected ? 'border-white/30 text-white dark:border-black/30 dark:text-black' : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}>
                          {persona.role}
                        </span>
                      </div>
                      <span className={`text-[10px] block truncate ${isSelected ? 'text-white/80 dark:text-black/80' : 'text-[var(--text-muted)]'}`}>
                        {persona.subtitle}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Additional One-Click Badges */}
            <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="text-[var(--text-muted)] font-mono">More accounts:</span>
              {ADDITIONAL_PERSONAS.map((p) => (
                <button
                  key={p.email}
                  type="button"
                  onClick={() => handleSelectPersona(p.email)}
                  className="px-2 py-0.5 rounded-full border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Pillars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
            {FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <div key={feat.label} className="p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-1">
                  <div className="w-7 h-7 rounded-xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] flex items-center justify-center border border-[var(--border-subtle)]">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[11px] font-bold block text-[var(--text-primary)] leading-tight">{feat.label}</span>
                  <span className="text-[9px] text-[var(--text-muted)] block leading-tight">{feat.desc}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right: Login Card */}
        <div className="w-full max-w-sm">
          <div className="p-7 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-strong)] space-y-5 shadow-xl shadow-black/5 dark:shadow-black/40">

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">Authentication</span>
                <span className="text-[10px] font-mono text-[var(--text-primary)] flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> Ready
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Sign In</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Select a profile above or enter your login details.
              </p>
            </div>

            {authError && (
              <div className="p-3.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card-muted)] text-xs font-semibold text-[var(--text-primary)]">
                ⚠ {authError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-primary)]">Email or Username</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    {...register('email')}
                    type="text"
                    autoComplete="username"
                    placeholder="firdaus or you@campusai.demo"
                    className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                  />
                </div>
                {errors.email && <p className="text-[11px] font-semibold text-red-500">{errors.email.message}</p>}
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
                    className="w-full pl-10 pr-10 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-[11px] font-semibold text-red-500">{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-2xl bg-black text-white dark:bg-white dark:text-black hover:opacity-90 text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-md hover:scale-[1.01]"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Enter Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <button
                onClick={() => setShowRegisterModal(true)}
                className="font-bold text-[var(--text-primary)] hover:underline cursor-pointer"
              >
                Create Account →
              </button>
              <span className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)]" />
                Encrypted
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Registration Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md p-7 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-strong)] space-y-4 relative shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">Register New Profile</h3>
                <p className="text-xs text-[var(--text-secondary)]">Create an institutional credential</p>
              </div>
              <button onClick={() => setShowRegisterModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {regError && (
              <div className="p-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card-muted)] text-xs font-semibold text-red-500">
                ⚠ {regError}
              </div>
            )}
            {regSuccess && (
              <div className="p-3 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)]">
                ✓ {regSuccess}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="text-xs font-bold block mb-1 text-[var(--text-primary)]">Full Name</label>
                <input
                  type="text" required placeholder="e.g. Firdaus Khan"
                  value={regName} onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl focus:outline-none focus:border-[var(--text-primary)] transition-colors text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1 text-[var(--text-primary)]">Email Address</label>
                <input
                  type="email" required placeholder="name@campusai.demo"
                  value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl focus:outline-none focus:border-[var(--text-primary)] transition-colors text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1 text-[var(--text-primary)]">Password</label>
                <input
                  type="password" required minLength={6} placeholder="••••••••"
                  value={regPassword} onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl focus:outline-none focus:border-[var(--text-primary)] transition-colors text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1 text-[var(--text-primary)]">Role</label>
                <select
                  value={regRole} onChange={(e) => setRegRole(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl focus:outline-none focus:border-[var(--text-primary)] transition-colors text-[var(--text-primary)]"
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty Member</option>
                  <option value="placement_officer">Placement Officer</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                <button type="button" onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={regLoading}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-black text-white dark:bg-white dark:text-black hover:opacity-90 disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shadow-md">
                  {regLoading ? <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : null}
                  Register & Sign In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)]">
        <p>Developed by <strong className="text-[var(--text-secondary)]">Sujeet, Daksh, Firdaus, Neha, Dhiraj, Arsh, Prathamesh, Shreya, Srushti</strong></p>
        <span className="font-mono text-[11px]">Campus AI · Monochrome Suite</span>
      </footer>
    </div>
  )
}
