import { useState, useEffect } from 'react'
import { Award, Plus, Calendar, FileSpreadsheet, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { assessmentService } from '@/services/assessmentService'
import { facultyService } from '@/services/facultyService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { Assessment, FacultyClass } from '@/types'

export function FacultyAssessments() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const [formData, setFormData] = useState({
    name: '',
    type: 'internal' as any,
    subject_id: 'sub-1',
    max_marks: 50,
    assessment_date: new Date().toISOString().slice(0, 10),
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [assess, cls] = await Promise.all([
        assessmentService.getAssessments(facultyId),
        facultyService.getMyClasses(facultyId),
      ])
      setAssessments(assess)
      setClasses(cls)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [facultyId])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await assessmentService.createAssessment({
        ...formData,
        faculty_id: facultyId,
        status: 'published',
      })
      toast.success('Assessment Created', `"${formData.name}" added to gradebook.`)
      setModalOpen(false)
      await loadData()
    } catch (err: any) {
      toast.error('Failed to create assessment', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const columns: Column<Assessment>[] = [
    {
      key: 'name',
      header: 'Assessment Name & Type',
      sortable: true,
      render: (r) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="mono-pill text-[10px] uppercase font-bold">{r.type}</span>
            <span className="font-bold text-[var(--text-primary)]">{r.name}</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] font-mono">{r.subject?.name || 'Distributed Systems'}</p>
        </div>
      ),
    },
    {
      key: 'max_marks',
      header: 'Max Score',
      render: (r) => <span className="font-mono text-xs font-bold">{r.max_marks} Marks</span>,
    },
    {
      key: 'assessment_date',
      header: 'Conducted Date',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {new Date(r.assessment_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Gradebook',
      className: 'text-right',
      render: () => (
        <Link to="/faculty/gradebook">
          <Button size="sm" variant="secondary" rightIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}>
            Enter Marks
          </Button>
        </Link>
      ),
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Examinations & Assessment Structure
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Configure internal tests, midterms, lab practicals, and quizzes with defined maximum marks.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          New Assessment
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={assessments}
        searchKey="name"
        searchPlaceholder="Search assessments..."
        isLoading={isLoading}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Examination / Test"
        subtitle="Define assessment structure and weightage"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Assessment Title"
            required
            placeholder="e.g. Internal Assessment 2 (Theory)"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Assigned Subject"
              value={formData.subject_id}
              onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.subject_id}>
                  {c.subject_code}: {c.subject_name}
                </option>
              ))}
            </Select>
            <Select
              label="Evaluation Type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
            >
              <option value="internal">Internal Test</option>
              <option value="quiz">Quiz</option>
              <option value="practical">Practical / Lab Exam</option>
              <option value="midterm">Mid-Term Exam</option>
              <option value="final">Final Exam</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Maximum Marks"
              type="number"
              required
              value={formData.max_marks}
              onChange={(e) => setFormData({ ...formData, max_marks: parseInt(e.target.value) || 50 })}
            />
            <Input
              label="Date of Examination"
              type="date"
              required
              value={formData.assessment_date}
              onChange={(e) => setFormData({ ...formData, assessment_date: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              Create Assessment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
