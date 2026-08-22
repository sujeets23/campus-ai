import { useState, useEffect } from 'react'
import { ListTodo, Plus, CheckCircle2, Clock, Calendar, Edit2, Check } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { studyMaterialService } from '@/services/studyMaterialService'
import { facultyService } from '@/services/facultyService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { LessonPlan, FacultyClass } from '@/types'

export function FacultyPlanner() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [plans, setPlans] = useState<LessonPlan[]>([])
  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const [formData, setFormData] = useState({
    unit: 'Unit 1: Foundations',
    topic: '',
    subject_id: 'sub-1',
    section_id: 'sec-a',
    planned_date: new Date().toISOString().slice(0, 10),
    status: 'planned' as 'planned' | 'in_progress' | 'completed',
    notes: '',
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [lp, cls] = await Promise.all([
        studyMaterialService.getLessonPlans('sub-1', facultyId),
        facultyService.getMyClasses(facultyId),
      ])
      setPlans(lp)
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
      await studyMaterialService.saveLessonPlan({
        ...formData,
        faculty_id: facultyId,
      })
      toast.success('Topic Added', `"${formData.topic}" recorded on curriculum planner.`)
      setModalOpen(false)
      setFormData({
        unit: 'Unit 1: Foundations',
        topic: '',
        subject_id: 'sub-1',
        section_id: 'sec-a',
        planned_date: new Date().toISOString().slice(0, 10),
        status: 'planned',
        notes: '',
      })
      await loadData()
    } catch (err: any) {
      toast.error('Failed to save topic', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleStatus = async (plan: LessonPlan) => {
    const nextStatus = plan.status === 'planned' ? 'in_progress' : plan.status === 'in_progress' ? 'completed' : 'planned'
    try {
      await studyMaterialService.saveLessonPlan({
        ...plan,
        status: nextStatus,
        completed_date: nextStatus === 'completed' ? new Date().toISOString().slice(0, 10) : undefined,
      })
      toast.success('Status Updated', `Marked as ${nextStatus.replace('_', ' ')}.`)
      await loadData()
    } catch (err: any) {
      toast.error('Update failed', err.message)
    }
  }

  const completedCount = plans.filter((p) => p.status === 'completed').length
  const progressPct = plans.length > 0 ? Math.round((completedCount / plans.length) * 100) : 0

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Course Lesson & Syllabus Progress Planner
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Unit-by-unit syllabus delivery tracking, lecture agenda scheduling, and completion auditing.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Add Curriculum Topic
        </Button>
      </div>

      {/* Progress Bar Header */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[var(--text-primary)]">Syllabus Completion Index · CS601: Distributed Systems</span>
          <span className="font-mono text-emerald-500 font-bold">{completedCount} / {plans.length} Topics ({progressPct}%)</span>
        </div>
        <div className="w-full h-2.5 bg-[var(--bg-card-muted)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
          <div className="h-full bg-black dark:bg-white rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }} />
        </div>
      </Card>

      {/* Topic List */}
      <div className="space-y-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="bento-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--border-strong)] transition-all"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="mono-pill text-[10px] font-bold">{plan.unit}</span>
                {plan.status === 'completed' ? (
                  <span className="mono-pill text-[10px] bg-emerald-500/10 text-emerald-500 font-bold border-emerald-500/30">
                    COMPLETED
                  </span>
                ) : plan.status === 'in_progress' ? (
                  <span className="mono-pill text-[10px] bg-amber-500/10 text-amber-500 font-bold border-amber-500/30">
                    IN PROGRESS
                  </span>
                ) : (
                  <span className="mono-pill text-[10px] text-[var(--text-muted)]">PLANNED</span>
                )}
              </div>
              <h4 className="text-xs font-bold text-[var(--text-primary)]">{plan.topic}</h4>
              {plan.notes && <p className="text-[11px] text-[var(--text-secondary)]">{plan.notes}</p>}
            </div>

            <div className="flex items-center gap-3 self-end sm:self-auto">
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Target: {plan.planned_date || 'Scheduled'}
              </span>
              <Button
                variant={plan.status === 'completed' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => handleToggleStatus(plan)}
                leftIcon={plan.status === 'completed' ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              >
                {plan.status === 'completed' ? 'Completed' : plan.status === 'in_progress' ? 'Mark Done' : 'Start Topic'}
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Lesson / Curriculum Topic"
        subtitle="Schedule unit topic and planned lecture delivery"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Curriculum Unit"
            required
            placeholder="e.g. Unit 3: Distributed Storage Systems"
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
          />
          <Input
            label="Topic Name / Concept"
            required
            placeholder="e.g. Consistent Hashing & Chord DHT Protocol"
            value={formData.topic}
            onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Planned Date"
              type="date"
              required
              value={formData.planned_date}
              onChange={(e) => setFormData({ ...formData, planned_date: e.target.value })}
            />
            <Select
              label="Initial Status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            >
              <option value="planned">Planned</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </Select>
          </div>
          <Textarea
            label="Topic Objectives & Reference Reading"
            rows={3}
            placeholder="Key demonstrations, problem sets, and lab exercises..."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              Add to Planner
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
