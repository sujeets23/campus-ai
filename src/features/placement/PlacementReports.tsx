import { useState } from 'react'
import { BarChart2, Download, TrendingUp, DollarSign, Building2, Users } from 'lucide-react'

export function PlacementReports() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Placement Statistics & Salary Reports</h1>
        <p className="text-xs text-slate-500 mt-1">Salary package distributions, department-wise placement percentages, and recruitment trends</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Median Package</span>
          <p className="text-2xl font-bold text-slate-900">7.8 LPA</p>
          <p className="text-[11px] text-emerald-600 font-medium">+15% YoY</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Placement %</span>
          <p className="text-2xl font-bold text-emerald-600">92.4%</p>
          <p className="text-[11px] text-slate-400">Total 320 Eligible</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Offers &gt; 12 LPA</span>
          <p className="text-2xl font-bold text-purple-700">42</p>
          <p className="text-[11px] text-slate-400">Tier 1 Dream Offers</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Recruiters Visited</span>
          <p className="text-2xl font-bold text-slate-900">38</p>
          <p className="text-[11px] text-slate-400">Companies Hosted</p>
        </div>
      </div>

      {/* Reports Actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Department-wise Salary Breakdown</h3>
            <p className="text-xs text-slate-500">Export average CTC, minimum CTC, and placement ratios segmented by CSE, ECE, ME, CE, and MBA.</p>
          </div>
          <button
            onClick={() => alert('Salary Breakdown CSV exported.')}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export Department Report (.CSV)
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Annual Placement Brochure & Audit</h3>
            <p className="text-xs text-slate-500">Formatted summary of recruiting partners, highest packages, and student testimonials for corporate relations.</p>
          </div>
          <button
            onClick={() => alert('Placement Brochure PDF exported.')}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Download Annual Brochure (.PDF)
          </button>
        </div>
      </div>
    </div>
  )
}
