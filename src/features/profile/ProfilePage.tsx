import { useAuth } from '@/features/auth/AuthContext'
import { getInitials } from '@/lib/utils'
import { User, Mail, Phone, GraduationCap, Building2, Calendar, ShieldCheck } from 'lucide-react'

export function ProfilePage() {
  const { user } = useAuth()
  const profile = user?.profile
  const student = user?.student
  const faculty = user?.faculty

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">User Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your identity and institutional records</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
        {/* Avatar & Role Header */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-gray-100">
          <div className="w-20 h-20 rounded-full bg-indigo-600 text-white flex items-center justify-center text-2xl font-bold shadow-md">
            {getInitials(profile?.name || 'User')}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h2 className="text-xl font-bold text-gray-900">{profile?.name}</h2>
            <p className="text-xs text-gray-500">{profile?.email}</p>
            <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wider mt-1">
              {profile?.role?.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Academic / Role Details */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl space-y-1 border border-gray-100">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Mail className="w-4 h-4 text-indigo-600" />
              <span>Official Email</span>
            </div>
            <p className="text-sm font-semibold text-gray-900">{profile?.email}</p>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl space-y-1 border border-gray-100">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Phone className="w-4 h-4 text-indigo-600" />
              <span>Phone Contact</span>
            </div>
            <p className="text-sm font-semibold text-gray-900">{profile?.phone || '+91 98765 43210'}</p>
          </div>

          {student && (
            <>
              <div className="p-4 bg-gray-50 rounded-xl space-y-1 border border-gray-100">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <GraduationCap className="w-4 h-4 text-indigo-600" />
                  <span>Roll Number / ID</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">{student.roll_no}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl space-y-1 border border-gray-100">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  <span>Department & Semester</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {student.department?.name} (Sem {student.current_semester} - Sec {student.section})
                </p>
              </div>
            </>
          )}

          {faculty && (
            <>
              <div className="p-4 bg-gray-50 rounded-xl space-y-1 border border-gray-100">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  <span>Designation & Dept</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {faculty.designation}, {faculty.department?.name}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl space-y-1 border border-gray-100">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>Specialization</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">{faculty.specialization}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
