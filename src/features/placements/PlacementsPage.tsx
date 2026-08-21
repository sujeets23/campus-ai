import { useState } from 'react'
import { MOCK_PLACEMENTS, MOCK_PLACEMENT_APPLICATIONS } from '@/lib/mockData'
import { useAuth } from '@/features/auth/AuthContext'
import { formatDate } from '@/lib/utils'
import { Briefcase, Building2, MapPin, CheckCircle2, XCircle, ArrowUpRight, DollarSign, Search, ShieldCheck } from 'lucide-react'
import type { Placement } from '@/types'

export function PlacementsPage() {
  const { user } = useAuth()
  const student = user?.student
  const studentCgpa = student?.cgpa || 8.4

  const [placements, setPlacements] = useState<Placement[]>(MOCK_PLACEMENTS)
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'applied' | 'eligible'>('all')

  const toggleApply = (placementId: string) => {
    setPlacements(prev =>
      prev.map(p => {
        if (p.id === placementId) {
          const nextApplied = !p.is_applied
          return {
            ...p,
            is_applied: nextApplied,
            application_status: nextApplied ? 'applied' : undefined
          }
        }
        return p
      })
    )
  }

  const filteredPlacements = placements.filter(p => {
    const matchesSearch = p.company?.name.toLowerCase().includes(search.toLowerCase()) ||
      p.role.toLowerCase().includes(search.toLowerCase()) ||
      p.required_skills.some(s => s.toLowerCase().includes(search.toLowerCase()))

    if (activeTab === 'applied') return matchesSearch && p.is_applied
    if (activeTab === 'eligible') return matchesSearch && (studentCgpa >= p.eligibility_criteria.min_cgpa)
    return matchesSearch
  })

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Briefcase className="w-6 h-6 text-indigo-600" />
          Campus Placements & Internships
        </h1>
        <p className="text-sm text-gray-500 mt-1">Official drives, CTC packages, automated eligibility matching and tracking</p>
      </div>

      {/* Overview Card */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10 text-indigo-200 border border-white/10">
            Placement Cell Portal
          </span>
          <h2 className="text-xl font-bold pt-1">Your Eligibility Status</h2>
          <p className="text-xs text-indigo-200">
            Registered CGPA: <span className="text-white font-bold">{studentCgpa}</span> · Current Backlogs: <span className="text-emerald-400 font-bold">0</span> · CSE Dept
          </p>
        </div>

        <div className="flex gap-4">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center min-w-[90px] border border-white/10">
            <p className="text-2xl font-bold">{placements.filter(p => studentCgpa >= p.eligibility_criteria.min_cgpa).length}</p>
            <p className="text-[11px] text-indigo-200">Eligible Drives</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center min-w-[90px] border border-white/10">
            <p className="text-2xl font-bold">{placements.filter(p => p.is_applied).length}</p>
            <p className="text-[11px] text-indigo-200">Applications</p>
          </div>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-full sm:w-auto">
          {[
            { id: 'all', label: 'All Openings' },
            { id: 'eligible', label: 'Eligible for You' },
            { id: 'applied', label: 'My Applications' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 sm:flex-none px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search roles, skills, companies..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Placement List */}
      <div className="grid md:grid-cols-2 gap-6">
        {filteredPlacements.map(placement => {
          const isEligible = studentCgpa >= placement.eligibility_criteria.min_cgpa
          const isApplied = placement.is_applied

          return (
            <div
              key={placement.id}
              className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-sm">
                      {placement.company?.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-base">{placement.role}</h3>
                      <p className="text-xs font-semibold text-gray-500">{placement.company?.name}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-extrabold text-emerald-600">
                      ₹{placement.package_lpa} LPA
                    </span>
                    <span className="block text-[10px] text-gray-400 capitalize">{placement.work_mode}</span>
                  </div>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                  {placement.description}
                </p>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {placement.required_skills.map((skill, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-gray-100 text-gray-700">
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Criteria Card */}
                <div className="p-3 bg-gray-50 rounded-xl space-y-1 text-xs border border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Min CGPA Required:</span>
                    <span className="font-bold text-gray-800">{placement.eligibility_criteria.min_cgpa}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Your Eligibility:</span>
                    {isEligible ? (
                      <span className="text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
                      </span>
                    ) : (
                      <span className="text-rose-600 font-semibold flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> Below Min CGPA
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[11px] text-gray-500">
                  Deadline: <span className="font-medium text-gray-700">{formatDate(placement.application_deadline)}</span>
                </span>

                <button
                  onClick={() => toggleApply(placement.id)}
                  disabled={!isEligible && !isApplied}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isApplied
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : !isEligible
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                  }`}
                >
                  {isApplied ? `Applied (${placement.application_status || 'Under Review'})` : 'Apply Now'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
