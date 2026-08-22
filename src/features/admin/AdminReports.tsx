import { useState } from 'react'
import { BarChart3, Download, TrendingUp, Users, CheckSquare, GraduationCap, FileSpreadsheet } from 'lucide-react'

export function AdminReports() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Institutional Reports & Analytics</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Cross-departmental performance indicators, attendance audits, and regulatory reports</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] flex items-center justify-center border border-[var(--border-subtle)]">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Academic Grade Distribution</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">CGPA bands, semester pass percentages, and subject failure analysis across departments.</p>
          </div>
          <button
            onClick={() => alert('Grade Analytics CSV exported successfully.')}
            className="mono-btn-secondary w-full"
          >
            <Download className="w-3.5 h-3.5" /> Export Report (.CSV)
          </button>
        </div>

        <div className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] flex items-center justify-center border border-[var(--border-subtle)]">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Attendance Shortage Audit</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">List of students falling below the mandatory 75% examination eligibility threshold.</p>
          </div>
          <button
            onClick={() => alert('Attendance Audit PDF exported successfully.')}
            className="mono-btn-secondary w-full"
          >
            <Download className="w-3.5 h-3.5" /> Export Audit (.PDF)
          </button>
        </div>

        <div className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] flex items-center justify-center border border-[var(--border-subtle)]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Placement & Salary Analytics</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">Department-wise placement statistics, median CTC packages, and recruiter retention rates.</p>
          </div>
          <button
            onClick={() => alert('Placement Analytics exported successfully.')}
            className="mono-btn-secondary w-full"
          >
            <Download className="w-3.5 h-3.5" /> Export Ledger (.XLSX)
          </button>
        </div>
      </div>
    </div>
  )
}
