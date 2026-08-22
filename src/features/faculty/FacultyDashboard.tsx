import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen, CalendarCheck, FileCheck, Award,
  Users, Clock, AlertTriangle, ArrowRight, CheckCircle2,
  FolderOpen, ListTodo, Plus, Megaphone
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { facultyService, type AtRiskStudentInfo } from '@/services/facultyService'
import { attendanceService } from '@/services/attendanceService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingState } from '@/components/ui/LoadingState'
import type { FacultyClass } from '@/types'

export function FacultyDashboard() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const facultyName = user?.profile?.name || 'Prof. Firdaus'

  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [atRiskList, setAtRiskList] = useState<AtRiskStudentInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      facultyService.getMyClasses(facultyId),
      facultyService.getAtRiskStudents(facultyId),
    ]).then(([cls, risks]) => {
      setClasses(cls)
      setAtRiskList(risks)
      setIsLoading(false)
    })
  }, [facultyId])

  if (isLoading) {
    return <LoadingState message="Loading your teaching dashboard and assigned schedules..." />
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300 text-left">
      {/* Top Banner */}
      <div className="bento-card p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="dot">FACULTY ACTIVE SESSION</Badge>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">SPRING 2025</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Welcome back, {facultyName}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            You have <strong className="text-[var(--text-primary)]">2 lectures</strong> scheduled today. 
            Review attendance and grade pending submissions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/faculty/attendance">
            <Button size="sm" leftIcon={<CalendarCheck className="w-3.5 h-3.5" />}>
              Mark Attendance
            </Button>
          </Link>
          <Link to="/faculty/classes">
            <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              My Classes
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card hover className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-secondary)]">My Assigned Classes</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-mono text-[var(--text-primary)]">{classes.length}</div>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">112 Enrolled Students</p>
        </Card>

        <Card hover className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-secondary)]">Today's Lectures</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-mono text-[var(--text-primary)]">2 Sessions</div>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">10:00 AM & 02:00 PM</p>
        </Card>

        <Card hover className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-secondary)]">Pending Grading</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-mono text-[var(--text-primary)]">14 Submissions</div>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">Assignment 2: Distributed KV</p>
        </Card>

        <Card hover className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-secondary)]">At-Risk Alerts</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center text-red-500">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-mono text-red-500">{atRiskList.length} Students</div>
          <p className="text-[11px] text-[var(--text-muted)] font-mono">Shortage & Low Marks</p>
        </Card>
      </div>

      {/* Grid: Assigned Classes & Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Assigned Classes */}
        <Card className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">My Assigned Course Classes</h3>
              <p className="text-[11px] text-[var(--text-secondary)]">Curriculum sections mapped to you</p>
            </div>
            <Link to="/faculty/classes">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                View All
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {classes.map((cls) => (
              <div
                key={cls.id}
                className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-all space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="mono-pill text-[10px] font-bold">{cls.subject_code}</span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">Sec {cls.section_name}</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{cls.subject_name}</h4>
                  <p className="text-[11px] text-[var(--text-secondary)] line-clamp-1">{cls.course_name}</p>
                </div>
                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                  <span>{cls.student_count} Students</span>
                  <Link
                    to={`/faculty/classes/${cls.id}`}
                    className="font-bold text-[var(--text-primary)] hover:underline flex items-center gap-1"
                  >
                    Open Hub <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Today's Lecture Schedule */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Today's Lectures</h3>
              <p className="text-[11px] text-[var(--text-secondary)]">Room & Period allocation</p>
            </div>
            <Link to="/faculty/timetable">
              <Button variant="ghost" size="sm">
                Full Week
              </Button>
            </Link>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-strong)] space-y-1 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-[10px] font-bold">10:00 AM – 11:00 AM</span>
                <span className="mono-pill text-[10px] bg-emerald-500/10 text-emerald-500 font-bold border-emerald-500/30">
                  NEXT UP
                </span>
              </div>
              <h4 className="text-xs font-bold text-[var(--text-primary)]">CS601: Distributed Systems</h4>
              <p className="text-[11px] text-[var(--text-secondary)]">Section A · Room 402, Block C</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-[10px]">02:00 PM – 04:00 PM</span>
                <span className="mono-pill text-[10px]">LAB</span>
              </div>
              <h4 className="text-xs font-bold text-[var(--text-primary)]">CS603L: Advanced Cloud Lab</h4>
              <p className="text-[11px] text-[var(--text-secondary)]">Section A · Cloud Lab 2</p>
            </div>
          </div>
        </Card>
      </div>

      {/* At-Risk Students Warning Section */}
      {atRiskList.length > 0 && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">At-Risk Student Alerts (Immediate Attention)</h3>
            </div>
            <Link to="/faculty/at-risk">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Manage Interventions
              </Button>
            </Link>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {atRiskList.map((item) => (
              <div key={item.student.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-[var(--text-primary)]">{item.student.profile?.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)] font-mono">
                    Roll: {item.student.roll_no} · {item.subjectName}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="mono-pill text-[10px] text-red-500 font-bold bg-red-500/10 border-red-500/30">
                    Attendance: {item.attendancePercentage}%
                  </span>
                  <span className="mono-pill text-[10px] text-amber-500 font-bold bg-amber-500/10 border-amber-500/30">
                    Avg Marks: {item.averageMarks}%
                  </span>
                  <Link to="/faculty/students">
                    <Button variant="secondary" size="sm">
                      Add Remarks
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
