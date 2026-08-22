import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  BookOpen, Users, CalendarCheck, FileCheck, FolderOpen,
  Award, FileSpreadsheet, Megaphone, BarChart3, ArrowLeft,
  Plus, CheckCircle2, Upload, Trash2, Send
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { facultyService } from '@/services/facultyService'
import { attendanceService } from '@/services/attendanceService'
import { assignmentService } from '@/services/assignmentService'
import { assessmentService } from '@/services/assessmentService'
import { studyMaterialService } from '@/services/studyMaterialService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { useToast } from '@/components/ui/Toast'
import type { Student, Assignment, Assessment, StudyMaterial } from '@/types'

export function FacultyClassDetails() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('overview')
  const [students, setStudents] = useState<Student[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [materials, setMaterials] = useState<StudyMaterial[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Modals
  const [modalType, setModalType] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Forms
  const [assignmentForm, setAssignmentForm] = useState({ title: '', description: '', max_marks: 50, due_date: '' })
  const [assessmentForm, setAssessmentForm] = useState({ name: '', type: 'internal' as any, max_marks: 50, assessment_date: '' })
  const [materialForm, setMaterialForm] = useState({ title: '', topic: '', content_type: 'pdf' as any, file_url: '' })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [stu, assign, assess, mat] = await Promise.all([
        facultyService.getClassStudents('sub-1', 'sec-a'),
        assignmentService.getAssignments('sub-1'),
        assessmentService.getAssessments(facultyId, 'sub-1'),
        studyMaterialService.getMaterials('sub-1', facultyId),
      ])
      setStudents(stu)
      setAssignments(assign)
      setAssessments(assess)
      setMaterials(mat)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await assignmentService.createAssignment({
        subject_id: 'sub-1',
        faculty_id: facultyId,
        title: assignmentForm.title,
        description: assignmentForm.description,
        max_marks: assignmentForm.max_marks,
        due_date: assignmentForm.due_date || new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
      })
      toast.success('Assignment Created', `"${assignmentForm.title}" published.`)
      setModalType(null)
      await loadData()
    } catch (err: any) {
      toast.error('Failed to create assignment', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await assessmentService.createAssessment({
        name: assessmentForm.name,
        type: assessmentForm.type,
        subject_id: 'sub-1',
        faculty_id: facultyId,
        max_marks: assessmentForm.max_marks,
        assessment_date: assessmentForm.assessment_date || new Date().toISOString().slice(0, 10),
        status: 'published',
      })
      toast.success('Assessment Created', `"${assessmentForm.name}" created.`)
      setModalType(null)
      await loadData()
    } catch (err: any) {
      toast.error('Failed to create assessment', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await studyMaterialService.uploadMaterial({
        title: materialForm.title,
        topic: materialForm.topic,
        content_type: materialForm.content_type,
        file_url: materialForm.file_url || 'https://drive.google.com/sample_lecture.pdf',
        subject_id: 'sub-1',
        faculty_id: facultyId,
        visibility: 'class',
      })
      toast.success('Material Uploaded', `"${materialForm.title}" added to class library.`)
      setModalType(null)
      await loadData()
    } catch (err: any) {
      toast.error('Upload failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BookOpen },
    { id: 'students', label: 'Students', icon: Users, count: students.length },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'assignments', label: 'Assignments', icon: FileCheck, count: assignments.length },
    { id: 'materials', label: 'Study Materials', icon: FolderOpen, count: materials.length },
    { id: 'assessments', label: 'Assessments', icon: Award, count: assessments.length },
    { id: 'marks', label: 'Gradebook', icon: FileSpreadsheet },
    { id: 'performance', label: 'Performance', icon: BarChart3 },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/faculty/classes"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Classes
          </Link>
          <div className="flex items-center gap-2">
            <Badge variant="solid">CS601</Badge>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Distributed Systems · Section A
            </h1>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            B.Tech Computer Science & Engineering · Semester 6 · Academic Year 2024-2025
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'assignments' && (
            <Button size="sm" onClick={() => setModalType('assignment')} leftIcon={<Plus className="w-3.5 h-3.5" />}>
              Create Assignment
            </Button>
          )}
          {activeTab === 'assessments' && (
            <Button size="sm" onClick={() => setModalType('assessment')} leftIcon={<Plus className="w-3.5 h-3.5" />}>
              New Assessment
            </Button>
          )}
          {activeTab === 'materials' && (
            <Button size="sm" onClick={() => setModalType('material')} leftIcon={<Upload className="w-3.5 h-3.5" />}>
              Upload Material
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Curriculum & Syllabus Description</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              This course covers fundamental architectures of distributed computing systems, including logical clocks,
              vector timestamps, consensus protocols (Paxos, Raft), Byzantine fault tolerance, distributed key-value storage,
              and remote procedure calls with gRPC and Protobuf.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[var(--border-subtle)]">
              <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl">
                <span className="text-[10px] text-[var(--text-muted)] font-mono">ENROLLED</span>
                <p className="text-lg font-black font-mono text-[var(--text-primary)]">{students.length} Students</p>
              </div>
              <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl">
                <span className="text-[10px] text-[var(--text-muted)] font-mono">CREDITS</span>
                <p className="text-lg font-black font-mono text-[var(--text-primary)]">4.0 Credits</p>
              </div>
              <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl">
                <span className="text-[10px] text-[var(--text-muted)] font-mono">AVG ATTENDANCE</span>
                <p className="text-lg font-black font-mono text-[var(--text-primary)]">86.2%</p>
              </div>
              <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl">
                <span className="text-[10px] text-[var(--text-muted)] font-mono">DELIVERABLES</span>
                <p className="text-lg font-black font-mono text-[var(--text-primary)]">{assignments.length} Tasks</p>
              </div>
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Weekly Lecture Slots</h3>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
                <div className="font-bold text-[var(--text-primary)]">Monday · 10:00 AM - 11:00 AM</div>
                <div className="text-[11px] text-[var(--text-muted)]">Room 402, Block C</div>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
                <div className="font-bold text-[var(--text-primary)]">Wednesday · 11:00 AM - 12:00 PM</div>
                <div className="text-[11px] text-[var(--text-muted)]">Room 402, Block C</div>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
                <div className="font-bold text-[var(--text-primary)]">Friday · 02:00 PM - 03:00 PM</div>
                <div className="text-[11px] text-[var(--text-muted)]">Room 402, Block C</div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* 2. STUDENTS TAB */}
      {activeTab === 'students' && (
        <DataTable
          columns={[
            {
              key: 'roll_no',
              header: 'Roll No',
              sortable: true,
              render: (r) => <span className="mono-pill font-bold">{r.roll_no}</span>,
            },
            {
              key: 'name',
              header: 'Student Name',
              sortable: true,
              render: (r) => (
                <div>
                  <div className="font-bold text-[var(--text-primary)]">{r.profile?.name}</div>
                  <div className="text-[10px] text-[var(--text-muted)] font-mono">{r.profile?.email}</div>
                </div>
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
              header: 'Subject Attendance',
              render: (r) => {
                const att = r.roll_no === 'CS2022004' ? 62 : 88
                return (
                  <span className={`font-mono text-xs font-bold ${att < 75 ? 'text-red-500' : 'text-emerald-500'}`}>
                    {att}%
                  </span>
                )
              },
            },
          ]}
          data={students}
          searchKey={(s) => `${s.profile?.name} ${s.roll_no}`}
          searchPlaceholder="Search enrolled students..."
        />
      )}

      {/* 3. ATTENDANCE TAB */}
      {activeTab === 'attendance' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Class Attendance Management</h3>
              <p className="text-xs text-[var(--text-secondary)]">Take attendance or inspect past lecture logs</p>
            </div>
            <Link to="/faculty/attendance">
              <Button size="sm" leftIcon={<CalendarCheck className="w-3.5 h-3.5" />}>
                Mark Today's Attendance
              </Button>
            </Link>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Use the dedicated Attendance module to execute period-by-period attendance recording with automated duplicate session prevention.
          </p>
        </Card>
      )}

      {/* 4. ASSIGNMENTS TAB */}
      {activeTab === 'assignments' && (
        <DataTable
          columns={[
            {
              key: 'title',
              header: 'Assignment Title',
              sortable: true,
              render: (r) => (
                <div>
                  <div className="font-bold text-[var(--text-primary)]">{r.title}</div>
                  <div className="text-xs text-[var(--text-secondary)] line-clamp-1">{r.description}</div>
                </div>
              ),
            },
            {
              key: 'max_marks',
              header: 'Max Score',
              render: (r) => <span className="font-mono text-xs">{r.max_marks} Pts</span>,
            },
            {
              key: 'due_date',
              header: 'Due Date',
              sortable: true,
              render: (r) => (
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {new Date(r.due_date).toLocaleDateString()}
                </span>
              ),
            },
          ]}
          data={assignments}
          searchKey="title"
          searchPlaceholder="Search assignments..."
        />
      )}

      {/* 5. STUDY MATERIALS TAB */}
      {activeTab === 'materials' && (
        <DataTable
          columns={[
            {
              key: 'title',
              header: 'Document / Asset Title',
              sortable: true,
              render: (r) => (
                <div>
                  <div className="font-bold text-[var(--text-primary)]">{r.title}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{r.description}</div>
                </div>
              ),
            },
            {
              key: 'topic',
              header: 'Topic / Unit',
              render: (r) => <span className="mono-pill text-[10px]">{r.topic || 'General'}</span>,
            },
            {
              key: 'content_type',
              header: 'Type',
              render: (r) => <span className="mono-pill uppercase text-[10px]">{r.content_type}</span>,
            },
          ]}
          data={materials}
          searchKey="title"
          searchPlaceholder="Search materials..."
        />
      )}

      {/* 6. ASSESSMENTS TAB */}
      {activeTab === 'assessments' && (
        <DataTable
          columns={[
            {
              key: 'name',
              header: 'Assessment Name',
              sortable: true,
              render: (r) => (
                <div>
                  <div className="font-bold text-[var(--text-primary)]">{r.name}</div>
                  <span className="mono-pill text-[10px] uppercase font-bold">{r.type}</span>
                </div>
              ),
            },
            {
              key: 'max_marks',
              header: 'Maximum Marks',
              render: (r) => <span className="font-mono text-xs font-bold">{r.max_marks} Marks</span>,
            },
            {
              key: 'assessment_date',
              header: 'Date',
              sortable: true,
              render: (r) => <span className="font-mono text-xs text-[var(--text-muted)]">{r.assessment_date}</span>,
            },
          ]}
          data={assessments}
          searchKey="name"
          searchPlaceholder="Search assessments..."
        />
      )}

      {/* 7. GRADEBOOK TAB */}
      {activeTab === 'marks' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Class Gradebook Matrix</h3>
              <p className="text-xs text-[var(--text-secondary)]">Inline editable spreadsheet with marks validation</p>
            </div>
            <Link to="/faculty/gradebook">
              <Button size="sm" rightIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}>
                Open Gradebook Editor
              </Button>
            </Link>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Open the full Gradebook spreadsheet to enter, validate, and compute final SGPA and internal grades.
          </p>
        </Card>
      )}

      {/* 8. PERFORMANCE TAB */}
      {activeTab === 'performance' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="space-y-1">
            <span className="text-xs text-[var(--text-secondary)] font-semibold">Average Test Score</span>
            <p className="text-2xl font-bold font-mono text-[var(--text-primary)]">78.4%</p>
            <p className="text-[11px] text-[var(--text-muted)] font-mono">Across 2 assessments</p>
          </Card>
          <Card className="space-y-1">
            <span className="text-xs text-[var(--text-secondary)] font-semibold">Assignment Turn-in Rate</span>
            <p className="text-2xl font-bold font-mono text-[var(--text-primary)]">94.2%</p>
            <p className="text-[11px] text-[var(--text-muted)] font-mono">54/58 submitted</p>
          </Card>
          <Card className="space-y-1">
            <span className="text-xs text-[var(--text-secondary)] font-semibold">At-Risk Count</span>
            <p className="text-2xl font-bold font-mono text-amber-500">1 Student</p>
            <p className="text-[11px] text-[var(--text-muted)] font-mono">Attendance &lt; 75%</p>
          </Card>
        </div>
      )}

      {/* CREATE ASSIGNMENT MODAL */}
      <Modal isOpen={modalType === 'assignment'} onClose={() => setModalType(null)} title="Create New Course Assignment">
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <Input label="Assignment Title" required placeholder="e.g. Distributed Key-Value Store Implementation" value={assignmentForm.title} onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Max Score / Marks" type="number" required value={assignmentForm.max_marks} onChange={(e) => setAssignmentForm({ ...assignmentForm, max_marks: parseInt(e.target.value) || 50 })} />
            <Input label="Due Date" type="date" required value={assignmentForm.due_date} onChange={(e) => setAssignmentForm({ ...assignmentForm, due_date: e.target.value })} />
          </div>
          <Textarea label="Instructions & Problem Statement" required rows={4} placeholder="Detailed guidelines, test cases, and repository format..." value={assignmentForm.description} onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>Publish Assignment</Button>
          </div>
        </form>
      </Modal>

      {/* CREATE ASSESSMENT MODAL */}
      <Modal isOpen={modalType === 'assessment'} onClose={() => setModalType(null)} title="Create New Assessment">
        <form onSubmit={handleCreateAssessment} className="space-y-4">
          <Input label="Assessment Name" required placeholder="e.g. Internal Test 1" value={assessmentForm.name} onChange={(e) => setAssessmentForm({ ...assessmentForm, name: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Type" value={assessmentForm.type} onChange={(e) => setAssessmentForm({ ...assessmentForm, type: e.target.value as any })}>
              <option value="internal">Internal Test</option>
              <option value="quiz">Quiz</option>
              <option value="practical">Practical / Lab</option>
              <option value="midterm">Mid-Term Exam</option>
              <option value="final">Final Exam</option>
            </Select>
            <Input label="Maximum Marks" type="number" required value={assessmentForm.max_marks} onChange={(e) => setAssessmentForm({ ...assessmentForm, max_marks: parseInt(e.target.value) || 50 })} />
          </div>
          <Input label="Date" type="date" required value={assessmentForm.assessment_date} onChange={(e) => setAssessmentForm({ ...assessmentForm, assessment_date: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>Save Assessment</Button>
          </div>
        </form>
      </Modal>

      {/* UPLOAD MATERIAL MODAL */}
      <Modal isOpen={modalType === 'material'} onClose={() => setModalType(null)} title="Upload Study Material">
        <form onSubmit={handleUploadMaterial} className="space-y-4">
          <Input label="Material Title" required placeholder="e.g. Paxos & Raft Consensus Architecture Slides" value={materialForm.title} onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Topic / Unit Name" required placeholder="Unit 2: Consensus" value={materialForm.topic} onChange={(e) => setMaterialForm({ ...materialForm, topic: e.target.value })} />
            <Select label="File Format" value={materialForm.content_type} onChange={(e) => setMaterialForm({ ...materialForm, content_type: e.target.value as any })}>
              <option value="pdf">PDF Document</option>
              <option value="ppt">PowerPoint (PPTX)</option>
              <option value="doc">Word Document</option>
              <option value="notes">Lecture Notes</option>
            </Select>
          </div>
          <Input label="File URL / Cloud Link" placeholder="https://drive.google.com/..." value={materialForm.file_url} onChange={(e) => setMaterialForm({ ...materialForm, file_url: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>Upload Material</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
