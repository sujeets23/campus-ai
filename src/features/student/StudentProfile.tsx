import { useAuth } from '@/features/auth/AuthContext'
import { getInitials } from '@/lib/utils'
import { User, Mail, Phone, GraduationCap, Award, BookOpen, Calendar, Shield } from 'lucide-react'

export function StudentProfile() {
  const { user } = useAuth()
  const student = user?.student
  const profile = user?.profile

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Student Profile</h1>
        <p className="text-xs text-slate-500 mt-1">Personal information, academic records, and enrollment details</p>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-100">
          <div className="w-24 h-24 rounded-2xl bg-indigo-600 text-white font-extrabold text-3xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
            {getInitials(profile?.name ?? 'Arjun Sharma')}
          </div>
          <div className="space-y-1 text-center sm:text-left flex-1">
            <h2 className="text-xl font-bold text-slate-900">{profile?.name}</h2>
            <p className="text-xs font-semibold text-indigo-600">Roll No: {student?.roll_no ?? '21CS042'}</p>
            <p className="text-xs text-slate-500">Bachelor of Technology • Computer Science & Engineering</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                Active Student
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                Semester {student?.current_semester ?? 6} (Sec {student?.section ?? 'A'})
              </span>
            </div>
          </div>
        </div>

        {/* Academic Details */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Academic Standing</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[11px] text-slate-500">Current CGPA</span>
              <p className="text-lg font-bold text-slate-900">{student?.cgpa ?? '8.74'}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[11px] text-slate-500">Admission Year</span>
              <p className="text-lg font-bold text-slate-900">{student?.admission_year ?? '2021'}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[11px] text-slate-500">Graduation Year</span>
              <p className="text-lg font-bold text-slate-900">2025</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[11px] text-slate-500">Credits Completed</span>
              <p className="text-lg font-bold text-slate-900">114 / 160</p>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Contact & Account Information</h3>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl border border-slate-100 flex items-center gap-3">
              <Mail className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-[10px] text-slate-400 block">Institutional Email</span>
                <span className="font-semibold text-slate-800">{profile?.email}</span>
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-100 flex items-center gap-3">
              <Phone className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-[10px] text-slate-400 block">Phone Number</span>
                <span className="font-semibold text-slate-800">{profile?.phone ?? '+91 98765 43210'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
