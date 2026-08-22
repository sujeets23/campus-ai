import { useState } from 'react'
import { BarChart2, Download, TrendingUp, DollarSign, Building2, Users } from 'lucide-react'

export function PlacementReports() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Placement Statistics & Salary Reports</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Salary package distributions, department-wise placement percentages, and recruitment trends</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bento-card p-5 space-y-1">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Median CTC</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono">11.8 LPA</p>
          <p className="text-[11px] text-[var(--text-secondary)] font-semibold">+15% YoY</p>
        </div>
        <div className="bento-card p-5 space-y-1">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Placement %</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono">92.4%</p>
          <p className="text-[11px] text-[var(--text-muted)]">320 Eligible Students</p>
        </div>
        <div className="bento-card p-5 space-y-1">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Offers &gt; 12 LPA</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono">42</p>
          <p className="text-[11px] text-[var(--text-muted)]">Tier 1 Dream Roles</p>
        </div>
        <div className="bento-card p-5 space-y-1">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Recruiters Visited</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono">38</p>
          <p className="text-[11px] text-[var(--text-muted)]">Campus Partners</p>
        </div>
      </div>

      {/* Reports Actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Department-wise Salary Breakdown</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">Export average CTC, minimum CTC, and placement ratios segmented by CSE, ECE, ME, CE, and MBA.</p>
          </div>
          <button
            onClick={() => alert('Salary Breakdown CSV exported.')}
            className="mono-btn-secondary w-full"
          >
            <Download className="w-3.5 h-3.5" /> Export Department Report (.CSV)
          </button>
        </div>

        <div className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Annual Placement Brochure & Audit</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">Formatted summary of recruiting partners, highest packages, and student testimonials for corporate relations.</p>
          </div>
          <button
            onClick={() => alert('Placement Brochure PDF exported.')}
            className="mono-btn-secondary w-full"
          >
            <Download className="w-3.5 h-3.5" /> Download Annual Brochure (.PDF)
          </button>
        </div>
      </div>
    </div>
  )
}
