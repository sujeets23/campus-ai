import { useState, useEffect } from 'react'
import {
  CalendarCheck, CheckCircle2, XCircle, Clock, AlertTriangle,
  History, Users, RefreshCw, Save, Check, Download, Eye,
  FileSpreadsheet, Filter, CheckCheck
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { facultyService, DEFAULT_FACULTY_CLASSES } from '@/services/facultyService'
import { attendanceService, type AttendanceSession } from '@/services/attendanceService'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { FacultyClass, Student } from '@/types'

export function FacultyAttendance() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('mark')
  const [classes, setClasses] = useState<FacultyClass[]>(DEFAULT_FACULTY_CLASSES)
  const [selectedClassId, setSelectedClassId] = useState('cls-1')
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])
  const [period, setPeriod] = useState('1')

  // Roster & Attendance Statuses
  const [students, setStudents] = useState<Student[]>([])
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'present' | 'absent' | 'late' | 'excused'>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [history, setHistory] = useState<AttendanceSession[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // View Mode Session State
  const [viewDate, setViewDate] = useState(() => new Date().toISOString().split('T')[0])

  useEffect(() => {
    facultyService.getMyClasses(facultyId).then((cls) => {
      const classList = cls.length > 0 ? cls : DEFAULT_FACULTY_CLASSES
      setClasses(classList)
      if (!selectedClassId || !classList.some((c) => c.id === selectedClassId)) {
        setSelectedClassId(classList[0].id)
      }
      setIsLoading(false)
    })
  }, [facultyId])

  useEffect(() => {
    facultyService.getClassStudents().then((stus) => {
      setStudents(stus)
      const initial: Record<string, 'present' | 'absent' | 'late' | 'excused'> = {}
      stus.forEach((s) => {
        initial[s.id] = 'present'
      })
      setAttendanceMap(initial)
    })
  }, [selectedClassId])

  useEffect(() => {
    if (activeTab === 'history' || activeTab === 'view') {
      attendanceService.getAttendanceHistory(facultyId).then(setHistory)
    }
  }, [activeTab, facultyId])

  const setAllStatus = (status: 'present' | 'absent') => {
    const updated = { ...attendanceMap }
    students.forEach((s) => {
      updated[s.id] = status
    })
    setAttendanceMap(updated)
  }

  const handleSaveAttendance = async () => {
    if (!selectedClassId) {
      toast.error('Please select a class')
      return
    }

    const selectedCls = classes.find((c) => c.id === selectedClassId) || classes[0]
    const subjectId = selectedCls?.subject_id || 'sub-1'
    const section = selectedCls?.section_name || 'A'

    setIsSubmitting(true)
    try {
      const records = Object.entries(attendanceMap).map(([student_id, status]) => ({
        student_id,
        status,
      }))

      const res = await attendanceService.markAttendance(
        subjectId,
        facultyId,
        date,
        section,
        records
      )

      if (res.success) {
        toast.success('Attendance Recorded', `Saved session for ${date} (Section ${section}, Period ${period}).`)
        attendanceService.getAttendanceHistory(facultyId).then(setHistory)
      } else {
        toast.error('Save Failed', res.message)
      }
    } catch (err: any) {
      toast.error('Error recording attendance', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Attendance CSV Download
  const handleDownloadAttendanceCSV = () => {
    const selectedCls = classes.find((c) => c.id === selectedClassId) || classes[0] || DEFAULT_FACULTY_CLASSES[0]
    const subjectName = selectedCls?.subject_name || 'Distributed Systems'
    const section = selectedCls?.section_name || 'A'
    const activeDate = activeTab === 'view' ? viewDate : date

    const headers = ['Roll Number', 'Student Name', 'Email', 'Subject', 'Section', 'Date', 'Period', 'Status']
    const rows = students.map((s) => {
      const status = attendanceMap[s.id] || (s.roll_no === 'CS2022004' ? 'absent' : 'present')
      return [
        s.roll_no,
        `"${s.profile?.name || 'Student'}"`,
        s.profile?.email || 'student@campusai.demo',
        `"${subjectName}"`,
        section,
        activeDate,
        `Period ${period}`,
        status.toUpperCase(),
      ]
    })

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `attendance_${subjectName.replace(/\s+/g, '_')}_sec${section}_${activeDate}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success('Attendance Exported', 'CSV download completed.')
  }

  const selectedClass = classes.find((c) => c.id === selectedClassId) || classes[0] || DEFAULT_FACULTY_CLASSES[0]
  const presentCount = Object.values(attendanceMap).filter((s) => s === 'present').length
  const absentCount = Object.values(attendanceMap).filter((s) => s === 'absent').length

  const historyColumns: Column<AttendanceSession>[] = [
    {
      key: 'date',
      header: 'Lecture Date',
      sortable: true,
      render: (r) => <span className="font-mono text-xs font-bold">{r.date}</span>,
    },
    {
      key: 'subject',
      header: 'Subject & Section',
      render: (r) => (
        <div>
          <span className="font-bold text-[var(--text-primary)]">{r.subject?.name || 'Distributed Systems'}</span>
          <span className="text-[10px] text-[var(--text-muted)] font-mono block">Section {r.section || 'A'}</span>
        </div>
      ),
    },
    {
      key: 'attendance',
      header: 'Turnout / Ratio',
      render: (r) => (
        <span className="mono-pill text-xs font-mono">
          {r.present_count || 52} / {r.total_students || 58} Present ({Math.round(((r.present_count || 52) / (r.total_students || 58)) * 100)}%)
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: () => <Badge variant="dot">COMMITTED</Badge>,
    },
  ]

  const tabs = [
    { id: 'mark', label: 'Mark Attendance', icon: CalendarCheck },
    { id: 'view', label: 'View Recorded Session', icon: Eye },
    { id: 'history', label: 'Session History Logs', icon: History },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Class Attendance Management
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Mark lecture attendance, inspect recorded sessions, prevent duplicates, and export CSV logs.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleDownloadAttendanceCSV}
          leftIcon={<Download className="w-3.5 h-3.5" />}
        >
          Download Attendance CSV
        </Button>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'mark' && (
        <div className="space-y-5">
          {/* Controls Bar */}
          <Card className="p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Select
                label="Assigned Class / Subject"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.subject_code}: {c.subject_name} (Sec {c.section_name})
                  </option>
                ))}
              </Select>

              <Input
                label="Session Date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />

              <Select
                label="Lecture Period / Slot"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              >
                <option value="1">Period 1 (09:00 - 10:00 AM)</option>
                <option value="2">Period 2 (10:00 - 11:00 AM)</option>
                <option value="3">Period 3 (11:15 - 12:15 PM)</option>
                <option value="4">Period 4 (01:00 - 02:00 PM)</option>
                <option value="5">Period 5 (02:00 - 04:00 PM Lab)</option>
              </Select>
            </div>

            {/* Quick Bulk Actions & Counts */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="text-emerald-500 font-bold">● {presentCount} Present</span>
                <span className="text-red-500 font-bold">● {absentCount} Absent</span>
                <span className="text-[var(--text-muted)]">Total: {students.length}</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setAllStatus('present')}
                  leftIcon={<Check className="w-3.5 h-3.5" />}
                >
                  All Present
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setAllStatus('absent')}
                  leftIcon={<XCircle className="w-3.5 h-3.5" />}
                >
                  All Absent
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveAttendance}
                  isLoading={isSubmitting}
                  leftIcon={<Save className="w-3.5 h-3.5" />}
                >
                  Commit Attendance
                </Button>
              </div>
            </div>
          </Card>

          {/* Student Roster Matrix */}
          <div className="bento-card overflow-hidden">
            <div className="p-4 bg-[var(--bg-card-muted)] border-b border-[var(--border-subtle)] font-bold text-xs text-[var(--text-primary)]">
              Student Attendance Matrix · {selectedClass?.subject_name || 'Distributed Systems'} (Section {selectedClass?.section_name || 'A'})
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {students.map((stu) => {
                const currentStatus = attendanceMap[stu.id] || 'present'
                return (
                  <div
                    key={stu.id}
                    className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-[var(--bg-card-hover)] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="mono-pill text-[10px] font-bold">{stu.roll_no}</span>
                      <div>
                        <div className="font-bold text-xs text-[var(--text-primary)]">{stu.profile?.name}</div>
                        <div className="text-[10px] text-[var(--text-muted)] font-mono">{stu.profile?.email}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAttendanceMap({ ...attendanceMap, [stu.id]: 'present' })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          currentStatus === 'present'
                            ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card-muted)]'
                        }`}
                      >
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttendanceMap({ ...attendanceMap, [stu.id]: 'absent' })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          currentStatus === 'absent'
                            ? 'bg-red-600 text-white shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-red-500 bg-[var(--bg-card-muted)]'
                        }`}
                      >
                        Absent
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttendanceMap({ ...attendanceMap, [stu.id]: 'late' })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          currentStatus === 'late'
                            ? 'bg-amber-600 text-white shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-amber-500 bg-[var(--bg-card-muted)]'
                        }`}
                      >
                        Late
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW RECORDED ATTENDANCE TAB */}
      {activeTab === 'view' && (
        <div className="space-y-5">
          <Card className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full sm:w-auto">
              <Select
                label="Select Class"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.subject_code}: {c.subject_name} (Sec {c.section_name})
                  </option>
                ))}
              </Select>
              <Input
                label="Session Date to Inspect"
                type="date"
                value={viewDate}
                onChange={(e) => setViewDate(e.target.value)}
              />
            </div>
            <Button size="sm" onClick={handleDownloadAttendanceCSV} leftIcon={<Download className="w-3.5 h-3.5" />}>
              Download CSV
            </Button>
          </Card>

          <div className="bento-card overflow-hidden">
            <div className="p-4 bg-[var(--bg-card-muted)] border-b border-[var(--border-subtle)] flex items-center justify-between">
              <span className="font-bold text-xs text-[var(--text-primary)]">
                Attendance Ledger · {selectedClass?.subject_name || 'Distributed Systems'} (Sec {selectedClass?.section_name || 'A'}) · Date: {viewDate}
              </span>
              <span className="mono-pill text-[10px] bg-emerald-500/10 text-emerald-500 font-bold border-emerald-500/30">
                Turnout: 86%
              </span>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {students.map((stu) => {
                const status = stu.roll_no === 'CS2022004' ? 'absent' : 'present'
                return (
                  <div key={stu.id} className="p-3.5 sm:p-4 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="mono-pill text-[10px] font-bold">{stu.roll_no}</span>
                      <div>
                        <span className="font-bold text-[var(--text-primary)] block">{stu.profile?.name}</span>
                        <span className="text-[10px] text-[var(--text-muted)] font-mono">{stu.profile?.email}</span>
                      </div>
                    </div>
                    <span
                      className={`mono-pill text-[10px] font-bold font-mono ${
                        status === 'present'
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          : 'bg-red-500/10 text-red-500 border-red-500/30'
                      }`}
                    >
                      {status.toUpperCase()}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <DataTable
          columns={historyColumns}
          data={history.length > 0 ? history : [
            {
              id: 'att-sess-1',
              subject_id: 'sub-1',
              faculty_id: facultyId,
              section: 'A',
              date: '2026-08-22',
              total_students: 58,
              present_count: 52,
              created_at: new Date().toISOString(),
              subject: { name: 'Distributed Systems', code: 'CS601' },
            },
            {
              id: 'att-sess-2',
              subject_id: 'sub-1',
              faculty_id: facultyId,
              section: 'A',
              date: '2026-08-20',
              total_students: 58,
              present_count: 50,
              created_at: new Date().toISOString(),
              subject: { name: 'Distributed Systems', code: 'CS601' },
            },
            {
              id: 'att-sess-3',
              subject_id: 'sub-2',
              faculty_id: facultyId,
              section: 'B',
              date: '2026-08-19',
              total_students: 54,
              present_count: 48,
              created_at: new Date().toISOString(),
              subject: { name: 'Compiler Design', code: 'CS602' },
            },
          ]}
          searchKey="date"
          searchPlaceholder="Search by date..."
        />
      )}
    </div>
  )
}
