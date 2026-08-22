import { useState, useEffect } from 'react'
import {
  ListTodo,
  Plus,
  CheckCircle2,
  Clock,
  Calendar,
  Edit2,
  Check,
  Trash2,
  Sparkles,
  BookOpen,
  RotateCcw,
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { studyMaterialService } from '@/services/studyMaterialService'
import { facultyService } from '@/services/facultyService'
import { departmentService } from '@/services/departmentService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { LessonPlan, FacultyClass, Subject, CourseSyllabusProgress, DeletedItemRecord } from '@/types'

export function FacultyPlanner() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('curriculum')
  const [selectedSubjectId, setSelectedSubjectId] = useState('sub-1')
  const [plans, setPlans] = useState<LessonPlan[]>([])
  const [deletedPlans, setDeletedPlans] = useState<DeletedItemRecord[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [progress, setProgress] = useState<CourseSyllabusProgress | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Modals & confirmation states
  const [modalOpen, setModalOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<LessonPlan | null>(null)
  const [planToDelete, setPlanToDelete] = useState<LessonPlan | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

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
      const [lp, del, subs, prog] = await Promise.all([
        studyMaterialService.getLessonPlans(selectedSubjectId, facultyId),
        studyMaterialService.getDeletedLessonPlans(),
        departmentService.getSubjects(),
        studyMaterialService.getCourseSyllabusProgress(selectedSubjectId, facultyId),
      ])
      setPlans(lp)
      setDeletedPlans(del)
      setSubjects(subs)
      setProgress(prog)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [facultyId, selectedSubjectId])

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      if (editingPlan) {
        await studyMaterialService.saveLessonPlan({
          ...editingPlan,
          ...formData,
          faculty_id: facultyId,
        })
        toast.success('Curriculum Topic Updated', `"${formData.topic}" details modified.`)
        setEditingPlan(null)
      } else {
        await studyMaterialService.saveLessonPlan({
          ...formData,
          faculty_id: facultyId,
          subject_id: selectedSubjectId,
        })
        toast.success('Curriculum Topic Added', `"${formData.topic}" recorded on syllabus tracker.`)
        setModalOpen(false)
      }
      setFormData({
        unit: 'Unit 1: Foundations',
        topic: '',
        subject_id: selectedSubjectId,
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
    const nextStatus =
      plan.status === 'planned'
        ? 'in_progress'
        : plan.status === 'in_progress'
        ? 'completed'
        : 'planned'
    try {
      await studyMaterialService.saveLessonPlan({
        ...plan,
        status: nextStatus,
        completed_date: nextStatus === 'completed' ? new Date().toISOString().slice(0, 10) : undefined,
      })
      toast.success('Syllabus Updated', `Marked as ${nextStatus.replace('_', ' ').toUpperCase()}.`)
      await loadData()
    } catch (err: any) {
      toast.error('Update failed', err.message)
    }
  }

  const handleSoftDelete = async () => {
    if (!planToDelete) return
    setIsSubmitting(true)
    try {
      await studyMaterialService.softDeleteLessonPlan(planToDelete.id, user?.profile?.id)
      toast.success('Topic Removed', 'Moved to Recently Deleted tab.')
      setPlanToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestoreTopic = async (id: string) => {
    await studyMaterialService.restoreLessonPlan(id)
    toast.success('Topic Restored', 'Curriculum topic restored to active syllabus.')
    await loadData()
  }

  const handlePermanentDeleteTopic = async (id: string) => {
    await studyMaterialService.permanentDeleteLessonPlan(id)
    toast.success('Topic Erased', 'Topic permanently removed from syllabus records.')
    await loadData()
  }

  const tabItems = [
    { id: 'curriculum', label: 'Curriculum & Progress Tracker' },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedPlans.length > 0 ? String(deletedPlans.length) : undefined,
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-500" />
            Syllabus Delivery & Progress Tracker
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Unit-by-unit syllabus delivery tracking, covered vs pending metrics, and estimated teaching hours.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="text-xs font-semibold h-9"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code})
              </option>
            ))}
          </Select>

          <Button
            size="sm"
            onClick={() => {
              setEditingPlan(null)
              setFormData({
                unit: 'Unit 1: Foundations',
                topic: '',
                subject_id: selectedSubjectId,
                section_id: 'sec-a',
                planned_date: new Date().toISOString().slice(0, 10),
                status: 'planned',
                notes: '',
              })
              setModalOpen(true)
            }}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Topic
          </Button>
        </div>
      </div>

      <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'curriculum' && (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          {progress && (
            <Card className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="solid">{progress.subject_code}</Badge>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      {progress.subject_name} · Academic Curriculum Progress
                    </h3>
                  </div>
                  <span className="text-xs text-[var(--text-secondary)] mt-0.5 block">
                    {progress.credits} Credit Course · Section A
                  </span>
                </div>

                <div className="text-right font-mono">
                  <span className="text-xl font-extrabold text-emerald-500">
                    {progress.coverage_percentage}%
                  </span>
                  <span className="text-xs text-[var(--text-muted)] block">Curriculum Covered</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-muted)] font-medium">Syllabus Covered</span>
                  <p className="text-base font-bold font-mono text-emerald-500">
                    {progress.completed_topics} Units
                  </p>
                  <span className="text-[10px] text-[var(--text-secondary)]">Verified Delivered</span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-muted)] font-medium">In Progress</span>
                  <p className="text-base font-bold font-mono text-amber-500">
                    {progress.in_progress_topics} Units
                  </p>
                  <span className="text-[10px] text-[var(--text-secondary)]">Under Active Delivery</span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-muted)] font-medium">Pending Syllabus</span>
                  <p className="text-base font-bold font-mono text-[var(--text-primary)]">
                    {progress.pending_topics} Units
                  </p>
                  <span className="text-[10px] text-[var(--text-secondary)]">Remaining Modules</span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-muted)] font-medium">Estimated Hours</span>
                  <p className="text-base font-bold font-mono text-[var(--text-primary)]">
                    ~{progress.estimated_hours_required} Hours
                  </p>
                  <span className="text-[10px] text-[var(--text-secondary)]">To Complete Syllabus</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 bg-[var(--bg-card-muted)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${progress.coverage_percentage}%` }}
                />
              </div>
            </Card>
          )}

          {/* Topic List */}
          <div className="space-y-3">
            {isLoading ? (
              <div className="p-12 text-center text-xs text-[var(--text-muted)] bento-card">
                Loading syllabus plan...
              </div>
            ) : plans.length === 0 ? (
              <div className="p-12 text-center bento-card space-y-2">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)]">
                  <ListTodo className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">No curriculum topics added yet</p>
                <p className="text-xs text-[var(--text-secondary)]">Click "Add Topic" above to start tracking syllabus delivery.</p>
              </div>
            ) : (
              plans.map((plan) => (
                <div
                  key={plan.id}
                  className="bento-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--border-strong)] transition-all"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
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

                  <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
                    <span className="font-mono text-[11px] text-[var(--text-muted)] mr-1">
                      {plan.completed_date ? `Done: ${plan.completed_date}` : `Target: ${plan.planned_date || 'Scheduled'}`}
                    </span>
                    <Button
                      variant={plan.status === 'completed' ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => handleToggleStatus(plan)}
                      leftIcon={plan.status === 'completed' ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    >
                      {plan.status === 'completed' ? 'Completed' : plan.status === 'in_progress' ? 'Mark Done' : 'Start Topic'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingPlan(plan)
                        setFormData({
                          unit: plan.unit,
                          topic: plan.topic,
                          subject_id: plan.subject_id,
                          section_id: plan.section_id || 'sec-a',
                          planned_date: plan.planned_date || new Date().toISOString().slice(0, 10),
                          status: plan.status || 'planned',
                          notes: plan.notes || '',
                        })
                      }}
                      leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setPlanToDelete(plan)}
                      leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* RECYCLE BIN TAB */}
      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Syllabus Planner"
          items={deletedPlans}
          onRestore={handleRestoreTopic}
          onPermanentDelete={handlePermanentDeleteTopic}
          isLoading={isLoading}
        />
      )}

      {/* Add / Edit Topic Modal */}
      <Modal
        isOpen={modalOpen || Boolean(editingPlan)}
        onClose={() => {
          setModalOpen(false)
          setEditingPlan(null)
        }}
        title={editingPlan ? 'Edit Curriculum Topic' : 'Add Curriculum Topic'}
        subtitle="Schedule unit topic and planned lecture delivery"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveTopic} className="space-y-4">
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
              label="Delivery Status"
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
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setModalOpen(false)
                setEditingPlan(null)
              }}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              {editingPlan ? 'Save Changes' : 'Add to Tracker'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Soft-Delete Confirmation Modal */}
      <ActionConfirmModal
        isOpen={Boolean(planToDelete)}
        onClose={() => setPlanToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Syllabus Topic"
        message={`Are you sure you want to remove "${planToDelete?.topic}" from the curriculum tracker?`}
        confirmText="Move to Trash"
        variant="danger"
        subtext="You can restore this topic at any time from the Recently Deleted tab."
        isLoading={isSubmitting}
      />
    </div>
  )
}
