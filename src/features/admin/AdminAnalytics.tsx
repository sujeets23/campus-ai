import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, Users, GraduationCap, Briefcase, Award } from 'lucide-react'
import { adminService, type AdminAnalyticsMetrics } from '@/services/adminService'
import { Card } from '@/components/ui/Card'
import { LoadingState } from '@/components/ui/LoadingState'

export function AdminAnalytics() {
  const [metrics, setMetrics] = useState<AdminAnalyticsMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    adminService.getMetrics().then((m) => {
      setMetrics(m)
      setIsLoading(false)
    })
  }, [])

  if (isLoading || !metrics) {
    return <LoadingState message="Calculating institutional intelligence metrics..." />
  }

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Deep Institutional Intelligence & Analytics
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Real database aggregations across admissions, faculty distribution, semester enrollments, and placement pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Semester-wise Student Distribution */}
        <Card className="space-y-4">
          <div className="border-b border-[var(--border-subtle)] pb-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Students by Semester Level</h3>
            <p className="text-[11px] text-[var(--text-secondary)]">Active enrollments across all academic years</p>
          </div>
          <div className="space-y-3">
            {metrics.studentsBySemester.map((s) => (
              <div key={s.semester} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{s.semester}</span>
                  <span className="font-mono text-[var(--text-muted)]">{s.count} Students</span>
                </div>
                <div className="w-full h-2 bg-[var(--bg-card-muted)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
                  <div className="h-full bg-black dark:bg-white rounded-full" style={{ width: `${(s.count / 150) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Degree Course Enrollments */}
        <Card className="space-y-4">
          <div className="border-b border-[var(--border-subtle)] pb-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Program Course Breakdown</h3>
            <p className="text-[11px] text-[var(--text-secondary)]">Undergraduate and Postgraduate streams</p>
          </div>
          <div className="space-y-3">
            {metrics.studentsByCourse.map((c) => (
              <div key={c.name} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{c.name}</span>
                  <span className="font-mono text-[var(--text-muted)]">{c.count} Students</span>
                </div>
                <div className="w-full h-2 bg-[var(--bg-card-muted)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
                  <div className="h-full bg-black dark:bg-white rounded-full" style={{ width: `${(c.count / 200) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Placement Conversion Funnel */}
      <Card className="space-y-4">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Placement Performance Summary</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Institutional recruitment funnel breakdown</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
            <span className="text-[11px] text-[var(--text-secondary)]">Total Applications</span>
            <div className="text-xl font-black font-mono">{metrics.placementStats.applications}</div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
            <span className="text-[11px] text-[var(--text-secondary)]">Shortlisted</span>
            <div className="text-xl font-black font-mono">{metrics.placementStats.shortlisted}</div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
            <span className="text-[11px] text-[var(--text-secondary)]">Selected</span>
            <div className="text-xl font-black font-mono text-emerald-500">{metrics.placementStats.selected}</div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
            <span className="text-[11px] text-[var(--text-secondary)]">Rejected</span>
            <div className="text-xl font-black font-mono text-red-500">{metrics.placementStats.rejected}</div>
          </div>
        </div>
      </Card>
    </div>
  )
}
