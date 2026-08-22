import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase, Users, FileText, CheckCircle2,
  Building2, Plus, ArrowUpRight, Sparkles, TrendingUp, Send
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { MOCK_PLACEMENTS, MOCK_COMPANIES } from '@/lib/mockData'
import { formatDate, getGreeting } from '@/lib/utils'

export function PlacementDashboard() {
  const { user } = useAuth()
  const profile = user?.profile
  const officerName = profile?.name || 'Officer Arsh'
  const activeJobs = MOCK_PLACEMENTS

  return (
    <div className="space-y-6 pb-12 text-left animate-in fade-in duration-200">
      {/* Header Bento Banner */}
      <div className="bento-card p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="mono-pill">
                <span className="green-dot" />
                Corporate Relations & Placements Directorate
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] px-2.5 py-0.5 rounded-full">
                BATCH OF 2025–2026
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              {getGreeting()}, <span className="font-serif-italic font-normal">{officerName}</span>.
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Recruiter engagement and corporate drive operations. Publish tier-1 vacancies, review student resume shortlists, issue interview call letters, and broadcast drive circulars.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-center min-w-[110px]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Avg Package</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] font-mono tracking-tight">14.8 LPA</span>
              <span className="text-[10px] text-[var(--text-secondary)] font-semibold block">+18% YoY</span>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-center min-w-[110px]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Placement %</span>
              <span className="text-2xl font-bold text-[var(--text-primary)] font-mono tracking-tight">92.4%</span>
              <span className="text-[10px] text-[var(--text-muted)] font-medium block">Class of 2026</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-muted)] block">Placement Operations:</span>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/placement/jobs"
            className="mono-btn-primary"
          >
            <Plus className="w-3.5 h-3.5" />
            Post Job Vacancy
          </Link>
          <Link
            to="/placement/jobs"
            className="mono-btn-secondary"
          >
            <Building2 className="w-3.5 h-3.5" />
            Register Corporate Recruiter
          </Link>
          <Link
            to="/placement/drives"
            className="mono-btn-secondary"
          >
            <Plus className="w-3.5 h-3.5" />
            Schedule Campus Drive
          </Link>
          <Link
            to="/placement/broadcast-notice"
            className="mono-btn-secondary"
          >
            <Send className="w-3.5 h-3.5" />
            Broadcast Drive Notice
          </Link>
        </div>
      </div>

      {/* 4 Stat Bento Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/placement/jobs" className="bento-card p-5 space-y-2 group hover:border-[var(--border-strong)]">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Active Job Openings</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono tracking-tight">{activeJobs.length}</p>
          <p className="text-[11px] text-[var(--text-muted)]">Across active recruiters</p>
        </Link>
        <Link to="/placement/applications" className="bento-card p-5 space-y-2 group hover:border-[var(--border-strong)]">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Pending Reviews</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono tracking-tight">42</p>
          <p className="text-[11px] text-[var(--text-muted)]">Resume submissions</p>
        </Link>
        <Link to="/placement/shortlisted" className="bento-card p-5 space-y-2 group hover:border-[var(--border-strong)]">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Shortlisted Candidates</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono tracking-tight">18</p>
          <p className="text-[11px] text-[var(--text-muted)]">Round 1 & 2 interviews</p>
        </Link>
        <Link to="/placement/selected" className="bento-card p-5 space-y-2 group hover:border-[var(--border-strong)]">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Total Offers Extended</span>
          <p className="text-2xl font-bold text-[var(--text-primary)] font-mono tracking-tight">9</p>
          <p className="text-[11px] text-[var(--text-muted)]">Offers accepted</p>
        </Link>
      </div>
    </div>
  )
}
