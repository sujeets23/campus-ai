import { useState, useEffect } from 'react'
import {
  FileCheck,
  Plus,
  Calendar,
  Eye,
  Trash2,
  Award,
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { assignmentService } from '@/services/assignmentService'
import { facultyService } from '@/services/facultyService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Assignment, AssignmentSubmission, FacultyClass, DeletedItemRecord } from '@/types'

export function FacultyAssignments() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('active')
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [deletedAssignments, setDeletedAssignments] = useState<DeletedItemRecord[]>([])
  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Submissions Modal
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([])
  const [gradingModalSub, setGradingModalSub] = useState<AssignmentSubmission | null>(null)
  const [gradeMarks, setGradeMarks] = useState<number>(0)
  const [gradeFeedback, setGradeFeedback] = useState('')

  // Create & Confirm Modals
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false)
  const [assignmentToDelete, setAssignmentToDelete] = useState<Assignment | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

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
      const [assigns, delList, cls] = await Promise.all([
        assignmentService.getAssignments(),
        assignmentService.getDeletedAssignments(),
        facultyService.getMyClasses(facultyId),
      ])
      setAssignments(assigns)
      setDeletedAssignments(delList)
      setClasses(cls)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [facultyId])

  const handleOpenPublish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.due_date) {
      toast.error('Missing fields', 'Title and Due Date are required.')
      return
    }
    setIsPublishConfirmOpen(true)
  }

  const handleCommitPublish = async () => {
    setIsSubmitting(true)
    try {
      await assignmentService.createAssignment({
        ...formData,
        faculty_id: facultyId,
      })
      toast.success('Assignment Published', `"${formData.title}" is now active for student submissions.`)
      setIsPublishConfirmOpen(false)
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

  const handleOpenSubmissions = async (assign: Assignment) => {
    setSelectedAssignment(assign)
    const subs = await assignmentService.getAllSubmissions(assign.id)
    setSubmissions(subs)
  }

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!gradingModalSub) return
    setIsSubmitting(true)
    try {
      await assignmentService.gradeSubmission(gradingModalSub.id, gradeMarks, gradeFeedback)
      toast.success('Submission Graded', `Recorded marks: ${gradeMarks}`)
      setGradingModalSub(null)
      if (selectedAssignment) {
        const updatedSubs = await assignmentService.getAllSubmissions(selectedAssignment.id)
        setSubmissions(updatedSubs)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!assignmentToDelete) return
    setIsSubmitting(true)
    try {
      await assignmentService.softDeleteAssignment(assignmentToDelete.id, user?.profile?.id)
      toast.success('Assignment Moved to Trash', 'Moved to Recently Deleted tab.')
      setAssignmentToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestore = async (id: string) => {
    await assignmentService.restoreAssignment(id)
    toast.success('Assignment Restored', 'Restored to active assignments.')
    await loadData()
  }

  const handlePermanentDelete = async (id: string) => {
    await assignmentService.permanentDeleteAssignment(id)
    toast.success('Assignment Erased', 'Permanently deleted from database.')
    await loadData()
  }

  const columns: Column<Assignment>[] = [
    {
      key: 'title',
      header: 'Assignment & Subject',
      sortable: true,
      render: (r) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="solid">{r.subject?.code || 'CS601'}</Badge>
            <span className="font-bold text-[var(--text-primary)]">{r.title}</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] line-clamp-1">{r.description}</p>
        </div>
      ),
    },
    {
      key: 'max_marks',
      header: 'Max Marks',
      render: (r) => <span className="mono-pill text-[10px] font-bold">{r.max_marks} Pts</span>,
    },
    {
      key: 'due_date',
      header: 'Submission Due Date',
      sortable: true,
      render: (r) => <span className="font-mono text-xs">{new Date(r.due_date).toLocaleDateString()}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => handleOpenSubmissions(r)} leftIcon={<Eye className="w-3.5 h-3.5" />}>
            Submissions
          </Button>
          <Button variant="danger" size="sm" onClick={() => setAssignmentToDelete(r)} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>
            Remove
          </Button>
        </div>
      ),
    },
  ]

  const tabs = [
    { id: 'active', label: 'Active Assignments', count: assignments.length },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedAssignments.length > 0 ? String(deletedAssignments.length) : undefined,
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-indigo-500" />
            Course Assignments & Lab Submissions
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Publish coursework deliverables, evaluate student submissions, and record marks.
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Create Assignment
        </Button>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'active' && (
        <DataTable
          columns={columns}
          data={assignments}
          searchKey="title"
          searchPlaceholder="Search assignments..."
        />
      )}

      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Assignments"
          items={deletedAssignments}
          onRestore={handleRestore}
          onPermanentDelete={handlePermanentDelete}
          isLoading={isLoading}
        />
      )}

      {/* Create Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create Course Assignment"
        subtitle="Issue new assignment or laboratory deliverable"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublish} className="space-y-4">
          <Input
            label="Assignment Title"
            required
            placeholder="e.g. Distributed Consensus Implementation (Raft Algorithm)"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Subject"
              value={formData.subject_id}
              onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.subject_id}>
                  {c.subject?.name || c.subject_name} ({c.subject?.code || c.subject_code})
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
            label="Due Date & Time"
            type="date"
            required
            value={formData.due_date}
            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
          />

          <Textarea
            label="Instructions & Guidelines"
            rows={4}
            placeholder="Detailed requirements, test cases, and submission formats..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Review & Issue Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ActionConfirmModal
        isOpen={isPublishConfirmOpen}
        onClose={() => setIsPublishConfirmOpen(false)}
        onConfirm={handleCommitPublish}
        title="Confirm Assignment Issuance"
        message={`Are you sure you want to issue "${formData.title}" with a due date of ${formData.due_date}?`}
        confirmText="Issue Assignment"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft-Delete Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(assignmentToDelete)}
        onClose={() => setAssignmentToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Assignment"
        message={`Are you sure you want to remove "${assignmentToDelete?.title}"?`}
        confirmText="Move to Trash"
        variant="danger"
        isLoading={isSubmitting}
      />

      {/* Submissions Modal */}
      <Modal
        isOpen={Boolean(selectedAssignment)}
        onClose={() => setSelectedAssignment(null)}
        title={`Submissions: ${selectedAssignment?.title}`}
        subtitle={`Total Submissions: ${submissions.length}`}
        maxWidth="xl"
      >
        <div className="space-y-3">
          {submissions.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              No students have submitted this assignment yet.
            </div>
          ) : (
            submissions.map((sub) => (
              <div key={sub.id} className="p-3.5 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-between">
                <div>
                  <p className="font-bold text-xs text-[var(--text-primary)]">
                    {sub.student?.profile?.name || 'Student'} ({sub.student?.roll_no || 'CS21B003'})
                  </p>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">
                    Submitted: {new Date(sub.submitted_at).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="mono-pill text-[10px] font-bold">
                    {sub.marks != null ? `${sub.marks} / ${selectedAssignment?.max_marks} Pts` : 'Ungraded'}
                  </span>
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
      </Modal>

      {/* Grading Dialog */}
      <Modal
        isOpen={Boolean(gradingModalSub)}
        onClose={() => setGradingModalSub(null)}
        title="Grade Student Submission"
        maxWidth="md"
      >
        <form onSubmit={handleSaveGrade} className="space-y-4">
          <Input
            label={`Score (out of ${selectedAssignment?.max_marks || 50})`}
            type="number"
            required
            max={selectedAssignment?.max_marks || 50}
            min={0}
            value={gradeMarks}
            onChange={(e) => setGradeMarks(parseInt(e.target.value) || 0)}
          />
          <Textarea
            label="Feedback & Comments"
            rows={3}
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
    </div>
  )
}
