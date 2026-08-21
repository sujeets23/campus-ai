import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { GraduationCap, Eye, EyeOff, Loader2, Bot } from 'lucide-react'
import { useAuth } from './AuthContext'
import { DEMO_CREDENTIALS } from '@/lib/mockData'
import { cn } from '@/lib/utils'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginForm = z.infer<typeof loginSchema>

const ROLE_COLORS: Record<string, string> = {
  Student: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Faculty: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Admin: 'bg-rose-50 text-rose-700 border-rose-200',
  'Placement Officer': 'bg-amber-50 text-amber-700 border-amber-200',
}

export function LoginPage() {
  const { login, isLoading } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: LoginForm) => {
    setAuthError(null)
    const result = await login(data.email, data.password)
    if (result.error) {
      setAuthError(result.error)
      return
    }
    navigate('/', { replace: true })
  }

  const fillDemo = (email: string, password: string) => {
    setValue('email', email)
    setValue('password', password)
    setAuthError(null)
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
              <p className="text-indigo-200 text-sm">Ask CampusAI anything about your schedule, attendance, assignments, or placements in natural language.</p>
            </div>
          </div>
          
          <blockquote className="text-white/90 text-lg font-medium leading-relaxed">
            "Your entire college experience — schedules, assignments, placements, and more — in one intelligent platform."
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
          © 2024 CampusAI. All rights reserved.
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-gray-50">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-gray-900 text-xl font-semibold">CampusAI</span>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
            <p className="mt-1 text-gray-500">Sign in to your CampusAI account</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register('email')}
                className={cn(
                  'w-full px-3.5 py-2.5 rounded-lg border text-gray-900 bg-white placeholder-gray-400',
                  'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
                  'transition-all text-sm',
                  errors.email ? 'border-red-400' : 'border-gray-300'
                )}
                placeholder="you@campusai.demo"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <button type="button" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  className={cn(
                    'w-full px-3.5 py-2.5 pr-10 rounded-lg border text-gray-900 bg-white placeholder-gray-400',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
                    'transition-all text-sm',
                    errors.password ? 'border-red-400' : 'border-gray-300'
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
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Auth error */}
            {authError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                {authError}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className={cn(
                'w-full py-2.5 px-4 rounded-lg font-medium text-white text-sm',
                'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99]',
                'transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
                'disabled:opacity-60 disabled:cursor-not-allowed',
                'flex items-center justify-center gap-2'
              )}
            >
              {(isSubmitting || isLoading) ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* Demo credentials */}
          <div>
            <div className="relative mb-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-gray-50 px-3 text-xs text-gray-500 font-medium">Demo accounts</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DEMO_CREDENTIALS.map((cred) => (
                <button
                  key={cred.role}
                  type="button"
                  onClick={() => fillDemo(cred.email, cred.password)}
                  className={cn(
                    'text-left p-3 rounded-lg border text-xs transition-all hover:shadow-sm',
                    ROLE_COLORS[cred.role] || 'bg-gray-50 text-gray-700 border-gray-200'
                  )}
                >
                  <div className="font-semibold">{cred.role}</div>
                  <div className="opacity-70 truncate">{cred.email}</div>
                </button>
              ))}
            </div>
            <p className="mt-2 text-center text-xs text-gray-400">
              Password for all demo accounts: <span className="font-mono font-medium">Demo@1234</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
