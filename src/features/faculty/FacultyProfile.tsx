import { useAuth } from '@/features/auth/AuthContext'
import { getInitials } from '@/lib/utils'
import { Mail, Phone, School, BookOpen, Award, Calendar } from 'lucide-react'

export function FacultyProfile() {
  const { user } = useAuth()
  const faculty = user?.faculty
  const profile = user?.profile

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Faculty Profile</h1>
        <p className="text-xs text-slate-500 mt-1">Academic credentials, department affiliation, and institutional details</p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-100">
          <div className="w-24 h-24 rounded-2xl bg-emerald-600 text-white font-extrabold text-3xl flex items-center justify-center shadow-lg shadow-emerald-600/30">
            {getInitials(profile?.name ?? 'Dr. Priya Nair')}
          </div>
          <div className="space-y-1 text-center sm:text-left flex-1">
            <h2 className="text-xl font-bold text-slate-900">{profile?.name}</h2>
            <p className="text-xs font-semibold text-emerald-600">Employee ID: {faculty?.employee_id ?? 'EMP-CS-012'}</p>
            <p className="text-xs text-slate-500">{faculty?.designation ?? 'Associate Professor'} • {faculty?.department?.name ?? 'Computer Science & Engineering'}</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                Regular Faculty
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-teal-700 border border-teal-200/60">
                Specialization: {faculty?.specialization ?? 'Distributed Systems & Database Engineering'}
              </span>
            </div>
          </div>
        </div>

        {/* Academic Details */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Institutional Standing</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[11px] text-slate-500">Department</span>
              <p className="text-sm font-bold text-slate-900">Computer Science</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[11px] text-slate-500">Joining Date</span>
              <p className="text-sm font-bold text-slate-900">{faculty?.joining_date ?? '2020-07-15'}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[11px] text-slate-500">Designation</span>
              <p className="text-sm font-bold text-slate-900">{faculty?.designation ?? 'Associate Professor'}</p>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Contact Information</h3>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl border border-slate-100 flex items-center gap-3">
              <Mail className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-[10px] text-slate-400 block">Faculty Email</span>
                <span className="font-semibold text-slate-800">{profile?.email}</span>
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-100 flex items-center gap-3">
              <Phone className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-[10px] text-slate-400 block">Contact Extension</span>
                <span className="font-semibold text-slate-800">{profile?.phone ?? '+91 87654 32109'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
