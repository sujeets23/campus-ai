import { useState, useEffect } from 'react'
import { FileCheck, Calendar, BookOpen, User, CheckCircle2 } from 'lucide-react'
import { assignmentService } from '@/services/assignmentService'
import { academicService } from '@/services/academicService'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Select } from '@/components/ui/Select'
import { useToast } from '@/components/ui/Toast'
import type { Assignment, Subject } from '@/types'

export function AdminAssignments() {
  const toast = useToast()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [subjectFilter, setSubjectFilter] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [assigns, subjs] = await Promise.all([
        assignmentService.getAssignments(subjectFilter || undefined),
        academicService.getSubjects(),
      ])
      setAssignments(assigns)
      setSubjects(subjs)
    } catch {
      toast.error('Failed to load assignments')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [subjectFilter])

  const columns: Column<Assignment>[] = [
    {
      key: 'title',
      header: 'Assignment Title & Subject',
      sortable: true,
      render: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="mono-pill text-[10px]">{row.subject?.code || 'CS601'}</span>
            <span className="font-bold text-[var(--text-primary)]">{row.title}</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] line-clamp-1">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'faculty',
      header: 'Faculty Instructor',
      render: (row) => (
        <div className="text-xs">
          <div className="font-semibold text-[var(--text-primary)]">{row.faculty?.profile?.name || 'Prof. Firdaus'}</div>
          <div className="text-[10px] text-[var(--text-muted)] font-mono">{row.faculty?.designation || 'Professor'}</div>
        </div>
      ),
    },
    {
      key: 'max_marks',
      header: 'Max Marks',
      render: (row) => <span className="font-mono text-xs font-bold">{row.max_marks} Pts</span>,
    },
    {
      key: 'due_date',
      header: 'Submission Due Date',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {new Date(row.due_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Institutional Assignment Oversight
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Monitor coursework, deliverables, and submissions across all academic departments.
          </p>
        </div>
        <div className="w-full sm:w-64">
          <Select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          >
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} - {s.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={assignments}
        searchKey="title"
        searchPlaceholder="Search assignment title..."
        isLoading={isLoading}
        emptyMessage="No institutional assignments found."
      />
    </div>
  )
}
