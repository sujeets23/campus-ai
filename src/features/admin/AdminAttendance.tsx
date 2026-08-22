import { useState, useEffect } from 'react'
import { CalendarCheck, AlertTriangle, CheckCircle2, TrendingUp, Users } from 'lucide-react'
import { attendanceService } from '@/services/attendanceService'
import { academicService } from '@/services/academicService'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { Department, Course } from '@/types'

export function AdminAttendance() {
  const toast = useToast()
  const [departments, setDepartments] = useState<Department[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const mockDepartmentAttendance = [
    { dept: 'Computer Science & Engineering', code: 'CSE', totalSessions: 420, averageAttendance: 84.5, shortageCount: 14 },
    { dept: 'Electronics & Communication', code: 'ECE', totalSessions: 380, averageAttendance: 81.2, shortageCount: 22 },
    { dept: 'Mechanical Engineering', code: 'ME', totalSessions: 340, averageAttendance: 76.8, shortageCount: 31 },
    { dept: 'Information Technology', code: 'IT', totalSessions: 390, averageAttendance: 88.1, shortageCount: 8 },
  ]

  const loadData = async () => {
    setIsLoading(true)
    try {
      const depts = await academicService.getDepartments()
      setDepartments(depts)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const columns: Column<typeof mockDepartmentAttendance[0]>[] = [
    {
      key: 'dept',
      header: 'Academic Department',
      sortable: true,
      render: (r) => (
        <div>
          <div className="font-bold text-[var(--text-primary)]">{r.dept}</div>
          <div className="text-[10px] text-[var(--text-muted)] font-mono">Code: {r.code}</div>
        </div>
      ),
    },
    {
      key: 'totalSessions',
      header: 'Lectures Conducted',
      render: (r) => <span className="font-mono text-xs font-semibold">{r.totalSessions} Sessions</span>,
    },
    {
      key: 'averageAttendance',
      header: 'Average Attendance',
      sortable: true,
      render: (r) => {
        const isGood = r.averageAttendance >= 80
        return (
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold">{r.averageAttendance}%</span>
            <span className={`w-2 h-2 rounded-full ${isGood ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          </div>
        )
      },
    },
    {
      key: 'shortageCount',
      header: 'At-Risk Students (<75%)',
      sortable: true,
      render: (r) => (
        <span className="mono-pill text-red-500 font-bold bg-red-500/10 border-red-500/30">
          {r.shortageCount} Students
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Institutional Attendance Monitoring
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Campus-wide attendance health, compliance threshold tracking, and shortage statistics.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card hover className="space-y-1.5">
          <div className="text-xs text-[var(--text-secondary)] font-semibold">Campus Average</div>
          <div className="text-2xl font-black font-mono text-[var(--text-primary)]">82.6%</div>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">Above 75% statutory norm</p>
        </Card>
        <Card hover className="space-y-1.5">
          <div className="text-xs text-[var(--text-secondary)] font-semibold">Total Lecture Hours</div>
          <div className="text-2xl font-black font-mono text-[var(--text-primary)]">1,530 Hrs</div>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">Across 4 departments</p>
        </Card>
        <Card hover className="space-y-1.5">
          <div className="text-xs text-[var(--text-secondary)] font-semibold">Shortage Flags</div>
          <div className="text-2xl font-black font-mono text-red-500">75 Students</div>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">Notification dispatched</p>
        </Card>
      </div>

      <DataTable
        columns={columns}
        data={mockDepartmentAttendance}
        searchKey="dept"
        searchPlaceholder="Search department..."
        isLoading={isLoading}
      />
    </div>
  )
}
