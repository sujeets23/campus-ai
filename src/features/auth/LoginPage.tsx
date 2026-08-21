import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { GraduationCap, Eye, EyeOff, Loader2, Bot, UserPlus, LogIn, CheckCircle2 } from 'lucide-react'
import { useAuth } from './AuthContext'
import { DEMO_CREDENTIALS } from '@/lib/mockData'
import { cn } from '@/lib/utils'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const signupSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  role: z.enum(['student', 'faculty', 'placement_officer', 'admin']),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type LoginForm = z.infer<typeof loginSchema>
type SignupForm = z.infer<typeof signupSchema>

const ROLE_COLORS: Record<string, string> = {
  Student: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Faculty: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Admin: 'bg-rose-50 text-rose-700 border-rose-200',
  'Placement Officer': 'bg-amber-50 text-amber-700 border-amber-200',
}

export function LoginPage() {
  const { login, signup, isLoading } = useAuth()
  const navigate = useNavigate()
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Login form
  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  // Signup form
  const signupForm = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: 'student',
    },
  })

  const onLoginSubmit = async (data: LoginForm) => {
    setAuthError(null)
    setSuccessMessage(null)
    const result = await login(data.email, data.password)
    if (result.error) {
      setAuthError(result.error)
      return
    }
    navigate('/', { replace: true })
  }

  const onSignupSubmit = async (data: SignupForm) => {
    setAuthError(null)
    setSuccessMessage(null)
    const result = await signup(data.email, data.password, data.fullName, data.role)
    if (result.error) {
      setAuthError(result.error)
      return
    }
    setSuccessMessage('Account created successfully! Redirecting to campus dashboard...')
    setTimeout(() => {
      navigate('/', { replace: true })
    }, 1500)
  }

  const fillDemo = (email: string, password: string) => {
    setAuthMode('signin')
    loginForm.setValue('email', email)
    loginForm.setValue('password', password)
    setAuthError(null)
    setSuccessMessage(null)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-indigo-600 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-white" />
          <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-white" />
          <div className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full bg-white" />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-indigo-600" />
            </div>
            <span className="text-white text-xl font-semibold">CampusAI</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex items-start gap-4 bg-white/10 backdrop-blur rounded-2xl p-6">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-white font-medium mb-1">AI-Powered Assistant</p>
              <p className="text-indigo-200 text-sm">
                Ask CampusAI anything about your schedule, attendance, assignments, or placements in natural language.
              </p>
            </div>
          </div>
          
          <blockquote className="text-white/90 text-lg font-medium leading-relaxed">
            "Your entire college experience — schedules, assignments, placements, and more — in one intelligent platform powered by Supabase & PostgreSQL."
          </blockquote>

          <div className="grid grid-cols-3 gap-4 pt-4">
            {[
              { label: 'Students', value: '1,200+' },
              { label: 'Departments', value: '12' },
              { label: 'Placed', value: '94%' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-white text-2xl font-bold">{stat.value}</div>
                <div className="text-indigo-200 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-indigo-200 text-sm">
          © 2026 CampusAI. All rights reserved.
        </div>
      </div>

      {/* Right panel — login/signup form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-gray-50">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-gray-900 text-xl font-semibold">CampusAI</span>
          </div>

          {/* Tab Switcher: Sign In vs Create Account */}
          <div className="flex bg-gray-200 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin')
                setAuthError(null)
                setSuccessMessage(null)
              }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all',
                authMode === 'signin'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup')
                setAuthError(null)
                setSuccessMessage(null)
              }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all',
                authMode === 'signup'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              <UserPlus className="w-4 h-4" />
              Create Account
            </button>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {authMode === 'signin' ? 'Welcome back' : 'Create an account'}
            </h1>
            <p className="mt-1 text-gray-500 text-sm">
              {authMode === 'signin'
                ? 'Sign in to access your student portal and AI assistant'
                : 'Join CampusAI to manage classes, attendance, and placements'}
            </p>
          </div>

          {/* Feedback messages */}
          {authError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
              {authError}
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              {successMessage}
            </div>
          )}

          {/* SIGN IN FORM */}
          {authMode === 'signin' && (
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  {...loginForm.register('email')}
                  className={cn(
                    'w-full px-3.5 py-2.5 rounded-lg border text-gray-900 bg-white placeholder-gray-400',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
                    'transition-all text-sm',
                    loginForm.formState.errors.email ? 'border-red-400' : 'border-gray-300'
                  )}
                  placeholder="student@example.com"
                />
                {loginForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-red-600">{loginForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <button type="button" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    {...loginForm.register('password')}
                    className={cn(
                      'w-full px-3.5 py-2.5 pr-10 rounded-lg border text-gray-900 bg-white placeholder-gray-400',
                      'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
                      'transition-all text-sm',
                      loginForm.formState.errors.password ? 'border-red-400' : 'border-gray-300'
                    )}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-red-600">{loginForm.formState.errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loginForm.formState.isSubmitting || isLoading}
                className={cn(
                  'w-full py-2.5 px-4 rounded-lg font-medium text-white text-sm',
                  'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99]',
                  'transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
                  'disabled:opacity-60 disabled:cursor-not-allowed',
                  'flex items-center justify-center gap-2'
                )}
              >
                {(loginForm.formState.isSubmitting || isLoading) ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          )}

          {/* CREATE ACCOUNT FORM */}
          {authMode === 'signup' && (
            <form onSubmit={signupForm.handleSubmit(onSignupSubmit)} className="space-y-4">
              <div>
                <label htmlFor="signup-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  {...signupForm.register('fullName')}
                  className={cn(
                    'w-full px-3.5 py-2.5 rounded-lg border text-gray-900 bg-white placeholder-gray-400',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
                    'transition-all text-sm',
                    signupForm.formState.errors.fullName ? 'border-red-400' : 'border-gray-300'
                  )}
                  placeholder="Aarav Patel"
                />
                {signupForm.formState.errors.fullName && (
                  <p className="mt-1 text-xs text-red-600">{signupForm.formState.errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  {...signupForm.register('email')}
                  className={cn(
                    'w-full px-3.5 py-2.5 rounded-lg border text-gray-900 bg-white placeholder-gray-400',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
                    'transition-all text-sm',
                    signupForm.formState.errors.email ? 'border-red-400' : 'border-gray-300'
                  )}
                  placeholder="student@example.com"
                />
                {signupForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-red-600">{signupForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-role" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Role
                </label>
                <select
                  id="signup-role"
                  {...signupForm.register('role')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty / Professor</option>
                  <option value="placement_officer">Placement Officer</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Password
                </label>
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  {...signupForm.register('password')}
                  className={cn(
                    'w-full px-3.5 py-2.5 rounded-lg border text-gray-900 bg-white placeholder-gray-400',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
                    'transition-all text-sm',
                    signupForm.formState.errors.password ? 'border-red-400' : 'border-gray-300'
                  )}
                  placeholder="Minimum 6 characters"
                />
                {signupForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-red-600">{signupForm.formState.errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-confirmPassword" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Confirm Password
                </label>
                <input
                  id="signup-confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  {...signupForm.register('confirmPassword')}
                  className={cn(
                    'w-full px-3.5 py-2.5 rounded-lg border text-gray-900 bg-white placeholder-gray-400',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
                    'transition-all text-sm',
                    signupForm.formState.errors.confirmPassword ? 'border-red-400' : 'border-gray-300'
                  )}
                  placeholder="Re-enter password"
                />
                {signupForm.formState.errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">{signupForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={signupForm.formState.isSubmitting || isLoading}
                className={cn(
                  'w-full py-2.5 px-4 rounded-lg font-medium text-white text-sm',
                  'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99]',
                  'transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
                  'disabled:opacity-60 disabled:cursor-not-allowed',
                  'flex items-center justify-center gap-2'
                )}
              >
                {(signupForm.formState.isSubmitting || isLoading) ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Creating Account...</>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>
          )}

          {/* Quick Demo Accounts */}
          <div>
            <div className="relative mb-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-gray-50 px-3 text-xs text-gray-500 font-medium">Quick Demo Accounts</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DEMO_CREDENTIALS.map((cred) => (
                <button
                  key={cred.role}
                  type="button"
                  onClick={() => fillDemo(cred.email, cred.password)}
                  className={cn(
                    'text-left p-2.5 rounded-lg border text-xs transition-all hover:shadow-sm',
                    ROLE_COLORS[cred.role] || 'bg-gray-50 text-gray-700 border-gray-200'
                  )}
                >
                  <div className="font-semibold">{cred.role}</div>
                  <div className="opacity-70 truncate text-[11px]">{cred.email}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
