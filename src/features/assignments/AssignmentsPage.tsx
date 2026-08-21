import { useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, formatDate } from '@/lib/utils'
import {
  ClipboardList,
  Clock,
  CheckCircle,
  AlertCircle,
  Upload,
  ExternalLink,
  Plus,
  X,
  Loader2,
  FileCheck2,
} from 'lucide-react'
import {
  useAssignments,
  useSubmissions,
  useSubmitAssignment,
  useCreateAssignment,
  useAllSubmissions,
  useGradeSubmission,
  useSubjects,
} from '@/hooks/useCampusData'
import type { Assignment, AssignmentSubmission } from '@/types'

type Tab = 'pending' | 'submitted' | 'graded' | 'manage_submissions'

export function AssignmentsPage() {
  const { user } = useAuth()
  const role = user?.profile?.role || 'student'
  const isFacultyOrAdmin = role === 'faculty' || role === 'admin'
  const studentId = user?.student?.id ?? 'student-1'
  const facultyId = user?.faculty?.id ?? 'fac-1'

  const [activeTab, setActiveTab] = useState<Tab>(isFacultyOrAdmin ? 'pending' : 'pending')
  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // Creation form state
  const [newTitle, setNewTitle] = useState('')
  const [newSubjectId, setNewSubjectId] = useState('')
  const [newMaxMarks, setNewMaxMarks] = useState('100')
  const [newDueDate, setNewDueDate] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('')

  // Grading modal state
  const [gradingSubmission, setGradingSubmission] = useState<AssignmentSubmission | null>(null)
  const [gradeMarks, setGradeMarks] = useState('')
  const [gradeFeedback, setGradeFeedback] = useState('')

  const { data: assignments = [] } = useAssignments()
  const { data: submissions = [] } = useSubmissions(studentId)
  const { data: allSubmissions = [] } = useAllSubmissions()
  const { data: subjects = [] } = useSubjects()

  const submitMutation = useSubmitAssignment()
  const createMutation = useCreateAssignment()
  const gradeMutation = useGradeSubmission()

  const today = new Date()
  const submittedAssignmentIds = new Set(submissions.map((s) => s.assignment_id))

  const pending = assignments.filter(
    (a) => !submittedAssignmentIds.has(a.id) && new Date(a.due_date) >= today
  )
  const overdue = assignments.filter(
    (a) => !submittedAssignmentIds.has(a.id) && new Date(a.due_date) < today
  )
  const submitted = submissions.filter((s) => s.status !== 'graded')
  const graded = submissions.filter((s) => s.status === 'graded')

  const tabs: { key: Tab; label: string; count: number }[] = isFacultyOrAdmin
    ? [
        { key: 'pending', label: 'All Assignments', count: assignments.length },
        { key: 'manage_submissions', label: 'Student Submissions', count: allSubmissions.length },
      ]
    : [
        { key: 'pending', label: 'Pending', count: pending.length + overdue.length },
        { key: 'submitted', label: 'Submitted', count: submitted.length },
        { key: 'graded', label: 'Graded', count: graded.length },
      ]

  const handleSubmit = async (assignId: string) => {
    setSubmittingId(assignId)
    await submitMutation.mutateAsync({
      assignmentId: assignId,
      studentId,
      fileUrl: `https://storage.collegeai.edu/submissions/${assignId}-submission.pdf`,
    })
    setSubmittingId(null)
  }

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newSubjectId || !newDueDate) return

    await createMutation.mutateAsync({
      title: newTitle,
      subject_id: newSubjectId,
      faculty_id: facultyId,
      max_marks: Number(newMaxMarks) || 100,
      due_date: new Date(newDueDate).toISOString(),
      description: newDescription,
      attachment_url: newAttachmentUrl || undefined,
    })

    setIsCreateModalOpen(false)
    setNewTitle('')
    setNewSubjectId('')
    setNewDueDate('')
    setNewDescription('')
    setNewAttachmentUrl('')
  }

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!gradingSubmission) return

    await gradeMutation.mutateAsync({
      submissionId: gradingSubmission.id,
      marks: Number(gradeMarks),
      feedback: gradeFeedback,
    })

    setGradingSubmission(null)
    setGradeMarks('')
    setGradeFeedback('')
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assignments & Assessments</h1>
          <p className="text-sm text-gray-500 mt-1">
            {isFacultyOrAdmin
              ? 'Create course assignments, monitor deadlines, and evaluate student work'
              : 'Track, manage, and submit your coursework and academic deliverables'}
          </p>
        </div>

        {isFacultyOrAdmin && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Create Assignment
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
              activeTab === tab.key
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {tab.label}
            {tab.count > 0 && (
              <span
                className={cn(
                  'text-xs px-1.5 py-0.5 rounded-full',
                  activeTab === tab.key ? 'bg-gray-100 text-gray-600' : 'bg-gray-200 text-gray-500'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* All / Pending Assignments Tab */}
      {activeTab === 'pending' && (
        <div className="space-y-3">
          {isFacultyOrAdmin ? (
            assignments.length === 0 ? (
              <EmptyState
                icon="📝"
                title="No assignments created yet"
                subtitle="Click '+ Create Assignment' to post the first assignment for your students."
              />
            ) : (
              assignments.map((assign) => (
                <AssignmentCard
                  key={assign.id}
                  assign={assign}
                  isFaculty={isFacultyOrAdmin}
                  submittingId={submittingId}
                  onSubmit={handleSubmit}
                />
              ))
            )
          ) : (
            <>
              {overdue.length > 0 && (
                <>
                  <div className="flex items-center gap-2 text-red-600">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-sm font-semibold">Overdue ({overdue.length})</span>
                  </div>
                  {overdue.map((assign) => (
                    <AssignmentCard
                      key={assign.id}
                      assign={assign}
                      isOverdue
                      submittingId={submittingId}
                      onSubmit={handleSubmit}
                    />
                  ))}
                  {pending.length > 0 && <div className="border-t border-gray-100 my-2" />}
                </>
              )}
              {pending.length > 0 && (
                <>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-semibold">Upcoming ({pending.length})</span>
                  </div>
                  {pending.map((assign) => (
                    <AssignmentCard
                      key={assign.id}
                      assign={assign}
                      submittingId={submittingId}
                      onSubmit={handleSubmit}
                    />
                  ))}
                </>
              )}
              {pending.length === 0 && overdue.length === 0 && (
                <EmptyState icon="✅" title="All caught up!" subtitle="No pending assignments." />
              )}
            </>
          )}
        </div>
      )}

      {/* Submitted Tab (Student) */}
      {activeTab === 'submitted' && (
        <div className="space-y-3">
          {submitted.length === 0 ? (
            <EmptyState
              icon="📋"
              title="No submitted assignments"
              subtitle="Your submissions will appear here."
            />
          ) : (
            submitted.map((sub) => <SubmissionCard key={sub.id} submission={sub} />)
          )}
        </div>
      )}

      {/* Graded Tab (Student) */}
      {activeTab === 'graded' && (
        <div className="space-y-3">
          {graded.length === 0 ? (
            <EmptyState
              icon="🎓"
              title="No graded assignments"
              subtitle="Graded work will appear here."
            />
          ) : (
            graded.map((sub) => <SubmissionCard key={sub.id} submission={sub} showGrade />)
          )}
        </div>
      )}

      {/* Faculty Submissions Review & Grading Tab */}
      {activeTab === 'manage_submissions' && (
        <div className="space-y-3">
          {allSubmissions.length === 0 ? (
            <EmptyState
              icon="📥"
              title="No submissions yet"
              subtitle="Student submissions for your assignments will appear here for grading."
            />
          ) : (
            allSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="bg-white rounded-xl border border-gray-100 p-4 space-y-3 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 text-sm">
                      {sub.assignment?.title || 'Assignment'}
                    </span>
                    <span
                      className={cn(
                        'text-xs px-2 py-0.5 rounded-full font-medium',
                        sub.status === 'graded'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      )}
                    >
                      {sub.status === 'graded' ? `Graded (${sub.marks} pts)` : 'Pending Evaluation'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Subject: {sub.assignment?.subject?.name || 'Computer Science'} · Student ID:{' '}
                    <span className="font-mono text-gray-700">{sub.student_id.substring(0, 8)}</span>
                  </p>
                  <p className="text-xs text-gray-400">
                    Submitted on {formatDate(sub.submitted_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {sub.file_url && (
                    <a
                      href={sub.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-200 transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View File
                    </a>
                  )}
                  <button
                    onClick={() => {
                      setGradingSubmission(sub)
                      setGradeMarks(sub.marks != null ? String(sub.marks) : '')
                      setGradeFeedback(sub.feedback || '')
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    {sub.status === 'graded' ? 'Edit Grade' : 'Grade Submission'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* CREATE ASSIGNMENT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Create New Assignment</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Assignment Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Distributed Database Transaction Analysis"
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Subject *</label>
                  <select
                    required
                    value={newSubjectId}
                    onChange={(e) => setNewSubjectId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="">Select subject...</option>
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name} ({sub.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-1">Maximum Marks *</label>
                  <input
                    type="number"
                    required
                    min="10"
                    max="1000"
                    value={newMaxMarks}
                    onChange={(e) => setNewMaxMarks(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Submission Deadline *</label>
                <input
                  type="datetime-local"
                  required
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Instructions & Problem Statement</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Provide instructions, required deliverables, and evaluation rubrics..."
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Attachment URL / Reference (Optional)</label>
                <input
                  type="url"
                  value={newAttachmentUrl}
                  onChange={(e) => setNewAttachmentUrl(e.target.value)}
                  placeholder="https://storage.collegeai.edu/problem-sheet.pdf"
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border rounded-xl text-gray-600 hover:bg-gray-50 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  {createMutation.isPending ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...</>
                  ) : (
                    'Publish Assignment'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GRADING MODAL */}
      {gradingSubmission && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Evaluate Submission</h3>
              <button
                onClick={() => setGradingSubmission(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGrade} className="space-y-4 text-sm">
              <div className="bg-gray-50 p-3 rounded-xl space-y-1 text-xs">
                <p className="font-semibold text-gray-800">
                  {gradingSubmission.assignment?.title || 'Assignment'}
                </p>
                <p className="text-gray-500">
                  Max Marks: {gradingSubmission.assignment?.max_marks || 100} pts
                </p>
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Marks Awarded *</label>
                <input
                  type="number"
                  required
                  min="0"
                  max={gradingSubmission.assignment?.max_marks || 100}
                  value={gradeMarks}
                  onChange={(e) => setGradeMarks(e.target.value)}
                  placeholder="e.g. 92"
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Feedback / Remarks</label>
                <textarea
                  rows={3}
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  placeholder="Excellent analysis. Make sure to optimize recursive call complexity."
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setGradingSubmission(null)}
                  className="px-4 py-2 border rounded-xl text-gray-600 hover:bg-gray-50 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={gradeMutation.isPending}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  {gradeMutation.isPending ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...</>
                  ) : (
                    'Save Grade'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function AssignmentCard({
  assign,
  isOverdue,
  isFaculty,
  submittingId,
  onSubmit,
}: {
  assign: Assignment
  isOverdue?: boolean
  isFaculty?: boolean
  submittingId: string | null
  onSubmit: (id: string) => void
}) {
  const today = new Date()
  const daysLeft = Math.ceil(
    (new Date(assign.due_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  )
  const isSubmitting = submittingId === assign.id

  return (
    <div
      className={cn(
        'bg-white rounded-xl border p-4 space-y-3 transition-all hover:shadow-sm',
        isOverdue ? 'border-red-200' : 'border-gray-100'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-gray-900 text-sm">{assign.title}</p>
            {isOverdue ? (
              <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-medium flex-shrink-0">
                Overdue
              </span>
            ) : daysLeft <= 3 ? (
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 font-medium flex-shrink-0">
                {daysLeft}d left
              </span>
            ) : null}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {assign.subject?.name || 'Core Course'} · {assign.faculty?.profile?.name || 'Faculty'}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-xs font-medium text-gray-700">{assign.max_marks} marks</p>
          <p className={cn('text-xs mt-0.5', isOverdue ? 'text-red-600 font-medium' : 'text-gray-400')}>
            Due: {formatDate(assign.due_date)}
          </p>
        </div>
      </div>
      <p className="text-xs text-gray-600 line-clamp-2">{assign.description}</p>
      <div className="flex items-center justify-between pt-1">
        <span className="text-xs text-gray-400 flex items-center gap-1">
          <ClipboardList className="w-3 h-3" />
          {assign.subject?.code || 'CS501'}
        </span>
        {!isFaculty && (
          <button
            onClick={() => onSubmit(assign.id)}
            disabled={isSubmitting}
            className={cn(
              'flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all',
              isOverdue
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-indigo-600 text-white hover:bg-indigo-700',
              isSubmitting && 'opacity-60 cursor-not-allowed'
            )}
          >
            <Upload className="w-3.5 h-3.5" />
            {isSubmitting ? 'Submitting...' : 'Submit Work'}
          </button>
        )}
      </div>
    </div>
  )
}

function SubmissionCard({
  submission,
  showGrade,
}: {
  submission: AssignmentSubmission
  showGrade?: boolean
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-gray-900 text-sm">
            {submission.assignment?.title || 'Assignment Submission'}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">{submission.assignment?.subject?.name}</p>
        </div>
        {showGrade && submission.marks != null && (
          <div className="text-right flex-shrink-0">
            <p className="text-xl font-bold text-gray-900">
              {submission.marks}
              <span className="text-sm font-normal text-gray-400">
                /{submission.assignment?.max_marks || 100}
              </span>
            </p>
            <div className="flex items-center gap-1 justify-end mt-0.5">
              <CheckCircle className="w-3 h-3 text-emerald-500" />
              <span className="text-xs text-emerald-600 font-medium">Graded</span>
            </div>
          </div>
        )}
      </div>
      {showGrade && submission.feedback && (
        <div className="bg-blue-50 rounded-lg p-3">
          <p className="text-xs font-medium text-blue-700 mb-1">Faculty Feedback</p>
          <p className="text-xs text-blue-600">{submission.feedback}</p>
        </div>
      )}
      <div className="flex items-center gap-2 text-xs text-gray-400">
        <ExternalLink className="w-3 h-3" />
        <span>Submitted on {formatDate(submission.submitted_at)}</span>
      </div>
    </div>
  )
}

function EmptyState({
  icon,
  title,
  subtitle,
}: {
  icon: string
  title: string
  subtitle: string
}) {
  return (
    <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
      <div className="text-4xl mb-3">{icon}</div>
      <p className="font-semibold text-gray-700">{title}</p>
      <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
    </div>
  )
}
