import { useState, useEffect } from 'react'
import {
  FileCheck, Plus, Calendar, Download, Eye,
  CheckCircle2, Clock, Trash2, Award
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { assignmentService } from '@/services/assignmentService'
import { facultyService } from '@/services/facultyService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { Assignment, AssignmentSubmission, FacultyClass } from '@/types'

export function FacultyAssignments() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Submissions Modal
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([])
  const [gradingModalSub, setGradingModalSub] = useState<AssignmentSubmission | null>(null)
  const [gradeMarks, setGradeMarks] = useState<number>(0)
  const [gradeFeedback, setGradeFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Create Assignment Modal
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject_id: 'sub-1',
    max_marks: 50,
    due_date: '',
    attachment_url: '',
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [assigns, cls] = await Promise.all([
        assignmentService.getAssignments(),
        facultyService.getMyClasses(facultyId),
      ])
      setAssignments(assigns)
      setClasses(cls)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenSubmissions = async (assignment: Assignment) => {
    setSelectedAssignment(assignment)
    try {
      const subs = await assignmentService.getAllSubmissions(assignment.id)
      setSubmissions(subs)
    } catch {
      setSubmissions([])
    }
  }

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!gradingModalSub) return

    setIsSubmitting(true)
    try {
      await assignmentService.gradeSubmission(gradingModalSub.id, gradeMarks, gradeFeedback)
      toast.success('Grade Submitted', `Scored ${gradeMarks} points.`)
      setGradingModalSub(null)
      if (selectedAssignment) {
        const subs = await assignmentService.getAllSubmissions(selectedAssignment.id)
        setSubmissions(subs)
      }
    } catch (err: any) {
      toast.error('Failed to submit grade', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await assignmentService.createAssignment({
        ...formData,
        faculty_id: facultyId,
        due_date: formData.due_date || new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
      })
      toast.success('Assignment Published', `"${formData.title}" created.`)
      setCreateModalOpen(false)
      setFormData({
        title: '',
        description: '',
        subject_id: 'sub-1',
        max_marks: 50,
        due_date: '',
        attachment_url: '',
      })
      await loadData()
    } catch (err: any) {
      toast.error('Failed to create assignment', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const columns: Column<Assignment>[] = [
    {
      key: 'title',
      header: 'Assignment Title & Subject',
      sortable: true,
      render: (r) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="mono-pill text-[10px] font-bold">{r.subject?.code || 'CS601'}</span>
            <span className="font-bold text-[var(--text-primary)]">{r.title}</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] line-clamp-1">{r.description}</p>
        </div>
      ),
    },
    {
      key: 'max_marks',
      header: 'Max Score',
      render: (r) => <span className="font-mono text-xs font-bold">{r.max_marks} Pts</span>,
    },
    {
      key: 'due_date',
      header: 'Deadline',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {new Date(r.due_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Submissions',
      className: 'text-right',
      render: (r) => (
        <Button size="sm" variant="secondary" onClick={() => handleOpenSubmissions(r)}>
          View Submissions
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Course Assignments & Deliverables
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Create deliverables for your assigned classes, inspect student turn-ins, and record grades.
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          New Assignment
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={assignments}
        searchKey="title"
        searchPlaceholder="Search assignment title..."
        isLoading={isLoading}
      />

      {/* SUBMISSIONS LIST MODAL */}
      <Modal
        isOpen={!!selectedAssignment}
        onClose={() => setSelectedAssignment(null)}
        title={`Submissions: ${selectedAssignment?.title}`}
        subtitle={`Max Marks: ${selectedAssignment?.max_marks} Pts · Due: ${selectedAssignment ? new Date(selectedAssignment.due_date).toLocaleDateString() : ''}`}
        maxWidth="3xl"
      >
        <div className="space-y-4">
          <div className="divide-y divide-[var(--border-subtle)] max-h-96 overflow-y-auto no-scrollbar">
            {submissions.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--text-muted)]">No student submissions turned in yet.</div>
            ) : (
              submissions.map((sub) => (
                <div key={sub.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-[var(--text-primary)]">{sub.student?.profile?.name || 'Firdaus Khan'}</div>
                    <div className="text-[10px] text-[var(--text-muted)] font-mono">
                      Roll: {sub.student?.roll_no || 'CS2022001'} · Submitted {new Date(sub.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {sub.status === 'graded' ? (
                      <span className="mono-pill text-xs font-mono font-bold text-emerald-500">
                        {sub.marks} / {selectedAssignment?.max_marks} Pts
                      </span>
                    ) : (
                      <Badge variant="outline">PENDING REVIEW</Badge>
                    )}

                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setGradingModalSub(sub)
                        setGradeMarks(sub.marks || 0)
                        setGradeFeedback(sub.feedback || '')
                      }}
                    >
                      Grade
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex justify-end pt-3 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setSelectedAssignment(null)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* GRADING MODAL */}
      <Modal
        isOpen={!!gradingModalSub}
        onClose={() => setGradingModalSub(null)}
        title={`Grade Submission: ${gradingModalSub?.student?.profile?.name || 'Student'}`}
        subtitle={`Max Marks: ${selectedAssignment?.max_marks} Pts`}
        maxWidth="md"
      >
        <form onSubmit={handleSaveGrade} className="space-y-4">
          <Input
            label={`Score / Points (0 - ${selectedAssignment?.max_marks})`}
            type="number"
            required
            max={selectedAssignment?.max_marks}
            value={gradeMarks}
            onChange={(e) => setGradeMarks(parseFloat(e.target.value) || 0)}
          />
          <Textarea
            label="Faculty Feedback & Assessment Notes"
            rows={3}
            placeholder="Feedback on solution quality, test cases, and code structure..."
            value={gradeFeedback}
            onChange={(e) => setGradeFeedback(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setGradingModalSub(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              Save Grade
            </Button>
          </div>
        </form>
      </Modal>

      {/* CREATE ASSIGNMENT MODAL */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create Course Assignment"
        subtitle="Publish deliverable to assigned section"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <Input
            label="Assignment Title"
            required
            placeholder="e.g. Distributed Key-Value Store Implementation"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Assigned Class"
              value={formData.subject_id}
              onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.subject_id}>
                  {c.subject_code}: {c.subject_name}
                </option>
              ))}
            </Select>
            <Input
              label="Max Marks"
              type="number"
              required
              value={formData.max_marks}
              onChange={(e) => setFormData({ ...formData, max_marks: parseInt(e.target.value) || 50 })}
            />
          </div>
          <Input
            label="Due Date"
            type="date"
            required
            value={formData.due_date}
            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
          />
          <Textarea
            label="Assignment Description & Problem Statement"
            required
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              Publish Assignment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
