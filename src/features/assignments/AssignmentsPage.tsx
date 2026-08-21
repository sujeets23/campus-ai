import { useState } from 'react'
import { MOCK_ASSIGNMENTS, MOCK_SUBMISSIONS } from '@/lib/mockData'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, formatDate } from '@/lib/utils'
import { ClipboardList, Clock, CheckCircle, AlertCircle, Upload, ExternalLink } from 'lucide-react'

type Tab = 'pending' | 'submitted' | 'graded'

const STATUS_CONFIG = {
  pending: { label: 'Pending', bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-400' },
  submitted: { label: 'Submitted', bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  late: { label: 'Late', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  graded: { label: 'Graded', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
}

export function AssignmentsPage() {
  const { user } = useAuth()
  const studentId = user?.student?.id ?? 'student-1'
  const [activeTab, setActiveTab] = useState<Tab>('pending')
  const [submittingId, setSubmittingId] = useState<string | null>(null)

  const today = new Date()
  const submittedAssignmentIds = new Set(MOCK_SUBMISSIONS.filter(s => s.student_id === studentId).map(s => s.assignment_id))

  const pending = MOCK_ASSIGNMENTS.filter(a => !submittedAssignmentIds.has(a.id) && new Date(a.due_date) >= today)
  const overdue = MOCK_ASSIGNMENTS.filter(a => !submittedAssignmentIds.has(a.id) && new Date(a.due_date) < today)
  const submitted = MOCK_SUBMISSIONS.filter(s => s.student_id === studentId && s.status !== 'graded')
  const graded = MOCK_SUBMISSIONS.filter(s => s.student_id === studentId && s.status === 'graded')

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'pending', label: 'Pending', count: pending.length + overdue.length },
    { key: 'submitted', label: 'Submitted', count: submitted.length },
    { key: 'graded', label: 'Graded', count: graded.length },
  ]

  const handleSubmit = (assignId: string) => {
    setSubmittingId(assignId)
    setTimeout(() => setSubmittingId(null), 1500)
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Assignments</h1>
        <p className="text-sm text-gray-500 mt-1">Track and submit your academic assignments</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
              activeTab === tab.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className={cn('text-xs px-1.5 py-0.5 rounded-full', activeTab === tab.key ? 'bg-gray-100 text-gray-600' : 'bg-gray-200 text-gray-500')}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Pending Tab */}
      {activeTab === 'pending' && (
        <div className="space-y-3">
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
                <AssignmentCard key={assign.id} assign={assign} submittingId={submittingId} onSubmit={handleSubmit} />
              ))}
            </>
          )}
          {pending.length === 0 && overdue.length === 0 && (
            <EmptyState icon="✅" title="All caught up!" subtitle="No pending assignments." />
          )}
        </div>
      )}

      {/* Submitted Tab */}
      {activeTab === 'submitted' && (
        <div className="space-y-3">
          {submitted.length === 0 ? (
            <EmptyState icon="📋" title="No submitted assignments" subtitle="Your submissions will appear here." />
          ) : (
            submitted.map((sub) => (
              <SubmissionCard key={sub.id} submission={sub} />
            ))
          )}
        </div>
      )}

      {/* Graded Tab */}
      {activeTab === 'graded' && (
        <div className="space-y-3">
          {graded.length === 0 ? (
            <EmptyState icon="🎓" title="No graded assignments" subtitle="Graded work will appear here." />
          ) : (
            graded.map((sub) => (
              <SubmissionCard key={sub.id} submission={sub} showGrade />
            ))
          )}
        </div>
      )}
    </div>
  )
}

function AssignmentCard({ assign, isOverdue, submittingId, onSubmit }: {
  assign: typeof MOCK_ASSIGNMENTS[0]
  isOverdue?: boolean
  submittingId: string | null
  onSubmit: (id: string) => void
}) {
  const today = new Date()
  const daysLeft = Math.ceil((new Date(assign.due_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  const isSubmitting = submittingId === assign.id

  return (
    <div className={cn('bg-white rounded-xl border p-4 space-y-3 transition-all hover:shadow-sm', isOverdue ? 'border-red-200' : 'border-gray-100')}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-gray-900 text-sm">{assign.title}</p>
            {isOverdue ? (
              <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-medium flex-shrink-0">Overdue</span>
            ) : daysLeft <= 3 ? (
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 font-medium flex-shrink-0">{daysLeft}d left</span>
            ) : null}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{assign.subject?.name} · {assign.faculty?.profile.name}</p>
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
          {assign.subject?.code}
        </span>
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
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </div>
  )
}

function SubmissionCard({ submission, showGrade }: { submission: typeof MOCK_SUBMISSIONS[0]; showGrade?: boolean }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-gray-900 text-sm">{submission.assignment?.title}</p>
          <p className="text-xs text-gray-500 mt-0.5">{submission.assignment?.subject?.name}</p>
        </div>
        {showGrade && submission.marks != null && (
          <div className="text-right flex-shrink-0">
            <p className="text-xl font-bold text-gray-900">{submission.marks}<span className="text-sm font-normal text-gray-400">/{submission.assignment?.max_marks}</span></p>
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

function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) {
  return (
    <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
      <div className="text-4xl mb-3">{icon}</div>
      <p className="font-semibold text-gray-700">{title}</p>
      <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
    </div>
  )
}
