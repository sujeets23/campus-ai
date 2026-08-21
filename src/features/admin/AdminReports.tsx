import { useState } from 'react'
import { BarChart3, Download, TrendingUp, Users, CheckSquare, GraduationCap, FileSpreadsheet } from 'lucide-react'

export function AdminReports() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Institutional Reports & Analytics</h1>
        <p className="text-xs text-slate-500 mt-1">Cross-departmental performance indicators, attendance audits, and regulatory reports</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Academic Grade Distribution</h3>
            <p className="text-xs text-slate-500">CGPA bands, semester pass percentages, and subject failure analysis across departments.</p>
          </div>
          <button
            onClick={() => alert('Grade Analytics CSV exported.')}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export Report (.CSV)
          </button>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckSquare className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Attendance Shortage Audit</h3>
            <p className="text-xs text-slate-500">List of students falling below the mandatory 75% examination eligibility threshold.</p>
          </div>
          <button
            onClick={() => alert('Attendance Audit PDF exported.')}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export Audit (.PDF)
          </button>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Placement & Salary Analytics</h3>
            <p className="text-xs text-slate-500">Department-wise placement statistics, median CTC packages, and recruiter retention rates.</p>
          </div>
          <button
            onClick={() => alert('Placement Analytics exported.')}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export Ledger (.XLSX)
          </button>
        </div>
      </div>
    </div>
  )
}
