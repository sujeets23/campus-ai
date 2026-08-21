import { MOCK_PLACEMENTS, MOCK_PLACEMENT_APPLICATIONS, MOCK_COMPANIES } from '@/lib/mockData'
import { Briefcase, Building2, Clock, TrendingUp } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { Link } from 'react-router-dom'

export function PlacementOfficerDashboard() {
  const totalJobs = MOCK_PLACEMENTS.length
  const totalApplications = MOCK_PLACEMENT_APPLICATIONS.length
  const shortlisted = MOCK_PLACEMENT_APPLICATIONS.filter(a => a.status === 'shortlisted').length
  const selected = MOCK_PLACEMENT_APPLICATIONS.filter(a => a.status === 'selected').length

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Placement Officer Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Manage placement drives and student applications</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Active Job Listings', value: totalJobs, icon: <Briefcase className="w-4 h-4" />, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Total Applications', value: totalApplications, icon: <TrendingUp className="w-4 h-4" />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Shortlisted', value: shortlisted, icon: <Clock className="w-4 h-4" />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Selected', value: selected, icon: <Building2 className="w-4 h-4" />, color: 'text-emerald-600 bg-emerald-50' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-100 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">{stat.label}</span>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${stat.color}`}>{stat.icon}</div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
          <span className="text-sm font-semibold text-gray-700">Active Placement Drives</span>
          <Link to="/placements" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">Manage all</Link>
        </div>
        <div className="divide-y divide-gray-50">
          {MOCK_PLACEMENTS.map((placement) => (
            <div key={placement.id} className="flex items-center gap-4 px-4 py-3">
              <div className="w-10 h-10 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{placement.company?.name} · {placement.role}</p>
                <p className="text-xs text-gray-500">₹{placement.package_lpa} LPA · Min CGPA: {placement.eligibility_criteria.min_cgpa}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs font-medium text-red-600">Deadline: {formatDate(placement.application_deadline)}</p>
                <p className="text-xs text-gray-400">{placement.work_mode}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
