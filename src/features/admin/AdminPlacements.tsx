import { useState } from 'react'
import { Briefcase, Building2, TrendingUp, Award, Users, CheckCircle2 } from 'lucide-react'
import { MOCK_PLACEMENTS, MOCK_COMPANIES, MOCK_PLACEMENT_APPLICATIONS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function AdminPlacements() {
  const totalOffers = 48
  const avgPackage = '8.4 LPA'
  const highestPackage = '24.0 LPA'
  const placementRate = '92.4%'

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Institutional Placement Overview</h1>
        <p className="text-xs text-slate-500 mt-1">High-level audits, recruiter affiliations, package statistics, and recruitment metrics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Placement Rate</span>
          <p className="text-2xl font-bold text-emerald-600">{placementRate}</p>
          <p className="text-[11px] text-slate-400">Class of 2024</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Average CTC</span>
          <p className="text-2xl font-bold text-slate-900">{avgPackage}</p>
          <p className="text-[11px] text-emerald-600">+12% vs last year</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Highest Package</span>
          <p className="text-2xl font-bold text-purple-700">{highestPackage}</p>
          <p className="text-[11px] text-slate-400">Product Engineering</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Total Offers</span>
          <p className="text-2xl font-bold text-slate-900">{totalOffers}</p>
          <p className="text-[11px] text-slate-400">32 Recruiter Drives</p>
        </div>
      </div>

      {/* Recruiter & Job Opportunities Audit */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 font-bold text-sm text-slate-800">
          Partner Recruiters & Ongoing Drives
        </div>
        <div className="divide-y divide-slate-100">
          {MOCK_PLACEMENTS.map((job) => (
            <div key={job.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-sm border border-purple-100">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">{job.title}</h3>
                  <p className="text-[11px] text-slate-500">{job.company?.name} • {job.location}</p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  {job.package_ctc}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">Deadline: {formatDate(job.deadline || job.application_deadline || new Date().toISOString())}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
