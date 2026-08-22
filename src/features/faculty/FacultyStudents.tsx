import { useState, useEffect } from 'react'
import {
  GraduationCap, Search, Eye, MessageSquare, ShieldCheck,
  AlertTriangle, CheckCircle2, User, BookOpen, Clock, Plus
} from 'lucide-react'
import { facultyService } from '@/services/facultyService'
import { studyMaterialService } from '@/services/studyMaterialService'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { useToast } from '@/components/ui/Toast'
import type { Student, FacultyRemark } from '@/types'

export function FacultyStudents() {
  const toast = useToast()
  const [students, setStudents] = useState<Student[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Drawer / Details Modal
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [remarks, setRemarks] = useState<FacultyRemark[]>([])
  const [newRemark, setNewRemark] = useState('')
  const [remarkCategory, setRemarkCategory] = useState<'academic' | 'attendance' | 'discipline' | 'performance' | 'general'>('academic')
  const [isPrivate, setIsPrivate] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const data = await facultyService.getClassStudents()
      setStudents(data)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenStudent = async (student: Student) => {
    setSelectedStudent(student)
    try {
      const rems = await studyMaterialService.getFacultyRemarks(student.id)
      setRemarks(rems)
    } catch {
      setRemarks([])
    }
  }

  const handleAddRemark = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newRemark.trim() || !selectedStudent) return

    setIsSubmitting(true)
    try {
      const rem = await studyMaterialService.addFacultyRemark({
        student_id: selectedStudent.id,
        faculty_id: 'fac-1',
        category: remarkCategory,
        remark: newRemark,
        is_private: isPrivate,
      })
      setRemarks([rem, ...remarks])
      setNewRemark('')
      toast.success('Remark Saved', 'Note recorded to student academic file.')
    } catch (err: any) {
      toast.error('Failed to save note', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const columns: Column<Student>[] = [
    {
      key: 'roll_no',
      header: 'Roll Number',
      sortable: true,
      render: (r) => <span className="mono-pill font-bold">{r.roll_no}</span>,
    },
    {
      key: 'name',
      header: 'Student Name / Email',
      sortable: true,
      render: (r) => (
        <div>
          <div className="font-bold text-[var(--text-primary)]">{r.profile?.name}</div>
          <div className="text-[10px] text-[var(--text-muted)] font-mono">{r.profile?.email}</div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department & Program',
      render: (r) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {r.department?.code || 'CSE'} · {r.course?.code || 'BTECH-CSE'}
        </span>
      ),
    },
    {
      key: 'cgpa',
      header: 'Cumulative GPA',
      sortable: true,
      render: (r) => <span className="font-mono text-xs font-bold">{r.cgpa?.toFixed(2) || '8.50'}</span>,
    },
    {
      key: 'attendance',
      header: 'Attendance %',
      sortable: true,
      render: (r) => {
        const att = r.roll_no === 'CS2022004' ? 62 : 88
        const isLow = att < 75
        return (
          <span className={`font-mono text-xs font-bold ${isLow ? 'text-red-500' : 'text-emerald-500'}`}>
            {att}% {isLow && '⚠️'}
          </span>
        )
      },
    },
    {
      key: 'actions',
      header: 'Profile',
      className: 'text-right',
      render: (r) => (
        <Button size="sm" variant="secondary" onClick={() => handleOpenStudent(r)}>
          View File
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Assigned Student Directory
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Academic roster of enrolled students across your assigned sections. View GPA, attendance, and record advisory remarks.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={students}
        searchKey={(s) => `${s.profile?.name} ${s.roll_no}`}
        searchPlaceholder="Search student name or roll number..."
        isLoading={isLoading}
      />

      {/* STUDENT PROFILE & REMARKS MODAL */}
      <Modal
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        title={`Academic Profile: ${selectedStudent?.profile?.name}`}
        subtitle={`Roll No: ${selectedStudent?.roll_no} · ${selectedStudent?.course?.name || 'B.Tech CSE'}`}
        maxWidth="2xl"
      >
        {selectedStudent && (
          <div className="space-y-5 text-left">
            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl">
                <span className="text-[10px] text-[var(--text-muted)] font-mono">CGPA</span>
                <p className="text-lg font-black font-mono text-[var(--text-primary)]">
                  {selectedStudent.cgpa?.toFixed(2) || '8.50'}
                </p>
              </div>
              <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl">
                <span className="text-[10px] text-[var(--text-muted)] font-mono">ATTENDANCE</span>
                <p className={`text-lg font-black font-mono ${selectedStudent.roll_no === 'CS2022004' ? 'text-red-500' : 'text-emerald-500'}`}>
                  {selectedStudent.roll_no === 'CS2022004' ? '62%' : '88%'}
                </p>
              </div>
              <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl">
                <span className="text-[10px] text-[var(--text-muted)] font-mono">STATUS</span>
                <p className="text-lg font-black font-mono text-[var(--text-primary)]">Regular</p>
              </div>
            </div>

            {/* Faculty Notes & Remarks */}
            <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
              <h4 className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                Faculty Academic Notes & Remarks
              </h4>

              {/* Add remark */}
              <form onSubmit={handleAddRemark} className="space-y-3 p-3.5 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Select
                    label="Category"
                    value={remarkCategory}
                    onChange={(e) => setRemarkCategory(e.target.value as any)}
                  >
                    <option value="academic">Academic Performance</option>
                    <option value="attendance">Attendance Warning</option>
                    <option value="discipline">Discipline</option>
                    <option value="performance">Project / Lab Work</option>
                    <option value="general">General Feedback</option>
                  </Select>

                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="isPrivate"
                      checked={isPrivate}
                      onChange={(e) => setIsPrivate(e.target.checked)}
                      className="rounded h-4 w-4 cursor-pointer"
                    />
                    <label htmlFor="isPrivate" className="text-xs font-semibold text-[var(--text-primary)] cursor-pointer">
                      Private Note (Hidden from Student)
                    </label>
                  </div>
                </div>

                <Textarea
                  rows={2}
                  placeholder="Record internal faculty notes, observation, or student recommendations..."
                  value={newRemark}
                  onChange={(e) => setNewRemark(e.target.value)}
                />

                <div className="flex justify-end">
                  <Button type="submit" size="sm" isLoading={isSubmitting} leftIcon={<Plus className="w-3.5 h-3.5" />}>
                    Save Note
                  </Button>
                </div>
              </form>

              {/* Remarks History */}
              <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar">
                {remarks.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] italic">No faculty remarks recorded yet.</p>
                ) : (
                  remarks.map((r) => (
                    <div key={r.id} className="p-3 bg-[var(--bg-card)] rounded-xl border border-[var(--border-subtle)] space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="mono-pill text-[10px] uppercase font-bold">{r.category}</span>
                          {r.is_private ? (
                            <span className="mono-pill text-[10px] bg-red-500/10 text-red-500 font-bold border-red-500/30">
                              PRIVATE NOTE
                            </span>
                          ) : (
                            <span className="mono-pill text-[10px] bg-emerald-500/10 text-emerald-500 font-bold border-emerald-500/30">
                              STUDENT VISIBLE
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-[var(--text-muted)]">
                          {new Date(r.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-[var(--text-primary)] leading-relaxed">{r.remark}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-[var(--border-subtle)]">
              <Button variant="secondary" size="sm" onClick={() => setSelectedStudent(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
