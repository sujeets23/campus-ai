import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase, Users, FileText, CheckCircle2,
  Building2, Plus, ArrowUpRight, Sparkles, TrendingUp
} from 'lucide-react'
import {
  MOCK_PLACEMENTS, MOCK_COMPANIES
} from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function PlacementDashboard() {
  const activeJobs = MOCK_PLACEMENTS
  const companies = MOCK_COMPANIES

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bento Banner */}
      <div className="bento-card p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="o-cite">
                <span className="green-dot" />
                Corporate Relations Directorate
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)]">DRIVES 2025-2026</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Placement & <span className="font-serif-italic font-normal">Corporate Relations</span> CRM
            </h1>
            <p className="text-xs text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Recruiter engagement and corporate drive operations. Publish tier-1 vacancies, review student resume shortlists, issue interview call letters, and record offers.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-center min-w-[100px]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Avg Package</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">14.8 LPA</span>
              <span className="text-[10px] text-[var(--text-secondary)] font-medium block">All Batches</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-center min-w-[100px]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Placement %</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">92.4%</span>
              <span className="text-[10px] text-[var(--text-muted)] font-medium block">Class of 2026</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-muted)] block">Placement Actions:</span>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/placement/jobs"
            className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-full text-xs font-bold flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Post Job Vacancy
          </Link>
          <Link
            to="/placement/companies"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Building2 className="w-3.5 h-3.5" />
            + Register Recruiter
          </Link>
          <Link
            to="/placement/drives"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Schedule Drive
          </Link>
          <Link
            to="/placement/announcements"
            className="px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-3.5 h-3.5" />
            + Broadcast Drive Notice
          </Link>
        </div>
      </div>

      {/* 4 Stat Bento Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/placement/jobs" className="bento-card p-5 space-y-2 group">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Active Job Openings</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{activeJobs.length}</p>
          <p className="text-[11px] text-[var(--text-muted)]">Across 12 recruiters</p>
        </Link>
        <Link to="/placement/companies" className="bento-card p-5 space-y-2 group">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Partner Companies</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{companies.length}</p>
          <p className="text-[11px] text-[var(--text-muted)]">Tier 1 Corporates</p>
        </Link>
        <Link to="/placement/applications" className="bento-card p-5 space-y-2 group">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Applications Received</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">142</p>
          <p className="text-[11px] text-[var(--text-muted)]">68 Pending screening</p>
        </Link>
        <Link to="/placement/selected" className="bento-card p-5 space-y-2 group">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Offers Released</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">28</p>
          <p className="text-[11px] text-[var(--text-muted)]">Highest: ₹24 LPA (Amazon)</p>
        </Link>
      </div>

      {/* Main 2-Column Bento Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Active Job Openings */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">Active Job Openings</h2>
                <p className="text-xs text-[var(--text-secondary)]">Recruitment drives currently accepting applications</p>
              </div>
              <Link to="/placement/jobs" className="text-xs font-bold hover:underline inline-flex items-center gap-1">
                View All <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {activeJobs.map((job) => (
                <div key={job.id} className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--text-primary)]">{job.company?.name || 'Company'}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                        {job.package_lpa} LPA
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{job.role} · Min CGPA: {job.eligibility_criteria.min_cgpa}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold block">Deadline: {formatDate(job.application_deadline)}</span>
                    <Link
                      to="/placement/applications"
                      className="text-[11px] font-bold underline"
                    >
                      Review Resumes →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Registered Companies */}
        <div className="space-y-6">
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Partner Companies</h2>
              <Link to="/placement/companies" className="text-xs font-bold hover:underline">
                Directory →
              </Link>
            </div>

            <div className="space-y-3">
              {companies.map((comp) => (
                <div key={comp.id} className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[var(--text-primary)] block">{comp.name}</span>
                    <span className="text-[10px] text-[var(--text-secondary)]">{comp.industry} · Enterprise Partner</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                    Tier 1
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
