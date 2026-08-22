import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, BookOpen, GraduationCap, Briefcase,
  Megaphone, Calendar, ArrowRight, ShieldCheck,
  TrendingUp, RefreshCw, BarChart2, CheckCircle2, AlertTriangle
} from 'lucide-react'
import { adminService, type AdminAnalyticsMetrics } from '@/services/adminService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingState } from '@/components/ui/LoadingState'

export function AdminDashboard() {
  const [metrics, setMetrics] = useState<AdminAnalyticsMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const loadData = async () => {
    setIsRefreshing(true)
    try {
      const data = await adminService.getMetrics()
      setMetrics(data)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  if (isLoading || !metrics) {
    return <LoadingState message="Connecting to Supabase and aggregating campus metrics..." />
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bento-card p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1 text-left">
          <div className="flex items-center gap-2">
            <Badge variant="dot">ROOT GOVERNANCE ACTIVE</Badge>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">CAMPUS AI v2.4</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Admin Governance Console
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Real-time oversight of institutional structure, enrolled users, academic records, and security logs.
          </p>
        </div>
        <div className="flex items-center gap-2 self-stretch md:self-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={loadData}
            isLoading={isRefreshing}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh Data
          </Button>
          <Link to="/admin/users">
            <Button size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              Manage Users
            </Button>
          </Link>
        </div>
      </div>

      {/* 8 Metric KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card hover className="text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-secondary)]">Total Students</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black tracking-tight text-[var(--text-primary)] font-mono">
            {metrics.totalStudents}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1 font-mono">
            <span className="text-emerald-500 font-bold">● Active</span> Enrolled
          </p>
        </Card>

        <Card hover className="text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-secondary)]">Faculty Members</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black tracking-tight text-[var(--text-primary)] font-mono">
            {metrics.totalFaculty}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1 font-mono">
            Across {metrics.totalDepartments} departments
          </p>
        </Card>

        <Card hover className="text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-secondary)]">Active Recruitment</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black tracking-tight text-[var(--text-primary)] font-mono">
            {metrics.activeJobs} Drives
          </div>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">
            {metrics.pendingApplications} applications
          </p>
        </Card>

        <Card hover className="text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-secondary)]">Announcements</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]">
              <Megaphone className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black tracking-tight text-[var(--text-primary)] font-mono">
            {metrics.announcementsStats.active} Active
          </div>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">
            {metrics.announcementsStats.published} published
          </p>
        </Card>
      </div>

      {/* Analytics & Academic Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Department Enrollment Breakdown */}
        <Card className="lg:col-span-2 text-left space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Department-Wise Student Distribution</h3>
              <p className="text-[11px] text-[var(--text-secondary)]">Aggregated from active class enrollments</p>
            </div>
            <Link to="/admin/academics">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Academics
              </Button>
            </Link>
          </div>

          <div className="space-y-3">
            {metrics.studentsByDepartment.map((dept) => {
              const pct = Math.round((dept.count / Math.max(metrics.totalStudents, 1)) * 100)
              return (
                <div key={dept.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[var(--text-primary)]">{dept.name}</span>
                    <span className="font-mono text-[var(--text-muted)]">
                      {dept.count} students ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[var(--bg-card-muted)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
                    <div
                      className="h-full bg-black dark:bg-white rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Placement Pipeline Conversion */}
        <Card className="text-left space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Placement Funnel</h3>
              <p className="text-[11px] text-[var(--text-secondary)]">Institutional recruitment stats</p>
            </div>
            <Link to="/admin/placements">
              <Button variant="ghost" size="sm">
                Placements
              </Button>
            </Link>
          </div>

          <div className="space-y-2.5">
            <div className="p-3 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Applications</span>
              <span className="text-xs font-bold font-mono text-[var(--text-primary)]">
                {metrics.placementStats.applications}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Shortlisted</span>
              <span className="text-xs font-bold font-mono text-[var(--text-primary)]">
                {metrics.placementStats.shortlisted}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Selected / Placed</span>
              <span className="text-xs font-bold font-mono text-emerald-500">
                {metrics.placementStats.selected}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Rejected</span>
              <span className="text-xs font-bold font-mono text-red-500">
                {metrics.placementStats.rejected}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Security & Audit Logs Section */}
      <Card className="text-left space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--text-primary)]" />
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Institutional Audit Log Feed</h3>
          </div>
          <Link to="/admin/audit-logs">
            <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              Full Audit Trail
            </Button>
          </Link>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {metrics.recentAuditLogs.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">No audit activity logged yet.</div>
          ) : (
            metrics.recentAuditLogs.map((log: any) => (
              <div key={log.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <span className="mono-pill text-[10px] uppercase font-bold">{log.action}</span>
                  <span className="text-[var(--text-primary)] font-medium">
                    {log.entity_type} {log.entity_id ? `(${log.entity_id.slice(0, 8)}...)` : ''}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}
