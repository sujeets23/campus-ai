import { useState, useEffect } from 'react'
import {
  Calendar,
  Clock,
  MapPin,
  BookOpen,
  Users,
  Plus,
  Sparkles,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Layers,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { timetableService } from '@/services/timetableService'
import { studyMaterialService } from '@/services/studyMaterialService'
import { autoScheduler } from '@/services/autoScheduler'
import { departmentService } from '@/services/departmentService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import { formatTime } from '@/lib/utils'
import type {
  TimetableEntry,
  CourseSyllabusProgress,
  AutoScheduleResult,
  Subject,
  DeletedItemRecord,
} from '@/types'

const DAYS = [
  { id: 1, label: 'Monday', short: 'Mon' },
  { id: 2, label: 'Tuesday', short: 'Tue' },
  { id: 3, label: 'Wednesday', short: 'Wed' },
  { id: 4, label: 'Thursday', short: 'Thu' },
  { id: 5, label: 'Friday', short: 'Fri' },
  { id: 6, label: 'Saturday', short: 'Sat' },
]

export function FacultyTimetable() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const facultyName = user?.profile?.name || 'Prof. Firdaus'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('grid')
  const [selectedDay, setSelectedDay] = useState(1)
  const [selectedTerm, setSelectedTerm] = useState('Spring 2026')
  const [selectedWeek, setSelectedWeek] = useState(1)
  const [schedule, setSchedule] = useState<TimetableEntry[]>([])
  const [deletedSlots, setDeletedSlots] = useState<DeletedItemRecord[]>([])
  const [syllabusProgress, setSyllabusProgress] = useState<CourseSyllabusProgress | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Modals & Draft states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingSlot, setEditingSlot] = useState<TimetableEntry | null>(null)
  const [slotToDelete, setSlotToDelete] = useState<TimetableEntry | null>(null)
  const [autoDraft, setAutoDraft] = useState<AutoScheduleResult | null>(null)
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Add / Edit Form State
  const [formData, setFormData] = useState({
    subject_id: 'sub-1',
    day_of_week: 1,
    start_time: '10:00',
    end_time: '11:00',
    room: 'Room 402, Block C',
    section: 'A',
    status: 'scheduled' as any,
  })
  const [clashWarning, setClashWarning] = useState<string | null>(null)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [tt, deleted, progress, subs] = await Promise.all([
        timetableService.getTimetableForFaculty(facultyId),
        timetableService.getDeletedTimetableEntries(),
        studyMaterialService.getCourseSyllabusProgress('sub-1', facultyId),
        departmentService.getSubjects(),
      ])
      setSchedule(tt)
      setDeletedSlots(deleted)
      setSyllabusProgress(progress)
      setSubjects(subs)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // Subscribe to realtime updates
    const unsubscribe = timetableService.subscribeToTimetable(() => {
      loadData()
    })
    return () => unsubscribe()
  }, [facultyId])

  // Conflict validation during form edits
  useEffect(() => {
    if (isAddModalOpen || editingSlot) {
      const validation = timetableService.validateClassClash(
        {
          id: editingSlot?.id,
          day_of_week: formData.day_of_week,
          start_time: formData.start_time,
          end_time: formData.end_time,
          room: formData.room,
          faculty_id: facultyId,
          section: formData.section,
        },
        schedule
      )
      if (validation.hasClash) {
        setClashWarning(validation.message || 'Time slot clash detected.')
      } else {
        setClashWarning(null)
      }
    }
  }, [formData, schedule, isAddModalOpen, editingSlot])

  const handleSaveSlot = async (e: React.FormEvent) => {
    e.preventDefault()
    if (clashWarning) {
      toast.error('Schedule Conflict', clashWarning)
      return
    }

    setIsSubmitting(true)
    try {
      if (editingSlot) {
        await timetableService.updateTimetableEntry(editingSlot.id, {
          ...formData,
          academic_term: selectedTerm,
          week_number: selectedWeek,
        })
        toast.success('Lecture Updated', 'Timetable slot adjusted successfully.')
        setEditingSlot(null)
      } else {
        const res = await timetableService.addTimetableEntry({
          ...formData,
          faculty_id: facultyId,
          academic_term: selectedTerm,
          week_number: selectedWeek,
        })
        if (res.success) {
          toast.success('Class Scheduled', `Added slot on ${DAYS.find((d) => d.id === formData.day_of_week)?.label}.`)
          setIsAddModalOpen(false)
        } else {
          toast.error('Failed to add slot', res.error)
        }
      }
      await loadData()
    } catch (err: any) {
      toast.error('Operation Failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!slotToDelete) return
    setIsSubmitting(true)
    try {
      await timetableService.softDeleteTimetableEntry(slotToDelete.id, user?.profile?.id, user?.profile?.name)
      toast.success('Slot Moved to Trash', 'Timetable slot moved to Recently Deleted.')
      setSlotToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestoreSlot = async (id: string) => {
    await timetableService.restoreTimetableEntry(id)
    toast.success('Slot Restored', 'Lecture restored to active schedule.')
    await loadData()
  }

  const handlePermanentDeleteSlot = async (id: string) => {
    await timetableService.permanentDeleteTimetableEntry(id)
    toast.success('Slot Deleted', 'Record permanently removed from database.')
    await loadData()
  }

  const handleGenerateAutoDraft = () => {
    if (!syllabusProgress) return
    setIsGenerating(true)
    setTimeout(() => {
      const result = autoScheduler.generateWeeklyDraft({
        courses: [syllabusProgress],
        facultyId,
        facultyName,
        section: 'A',
        academicTerm: selectedTerm,
        existingSchedule: schedule,
      })
      setAutoDraft(result)
      setIsGenerating(false)
      toast.success('Auto-Schedule Generated', `Calculated ${result.totalLecturesScheduled} optimal lecture slots.`)
    }, 400)
  }

  const handlePublishDraft = async () => {
    if (!autoDraft || autoDraft.generatedSlots.length === 0) return
    setIsSubmitting(true)
    try {
      const res = await timetableService.publishDraftBatch(autoDraft.generatedSlots)
      if (res.success) {
        toast.success('Timetable Published', `Committed ${res.count} lecture slots to the live master schedule!`)
        setIsPublishModalOpen(false)
        setAutoDraft(null)
        setActiveTab('grid')
        await loadData()
      } else {
        toast.error('Publish Failed', res.error)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const currentSlots = schedule
    .filter((s) => s.day_of_week === selectedDay && !s.is_deleted)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))

  const tabItems = [
    { id: 'grid', label: 'Weekly Schedule Grid' },
    {
      id: 'auto_scheduler',
      label: 'Syllabus Auto-Scheduler',
      badge: syllabusProgress ? `${syllabusProgress.coverage_percentage}% covered` : undefined,
    },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedSlots.length > 0 ? String(deletedSlots.length) : undefined,
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-500" />
            Faculty Timetable & Syllabus Scheduler
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Interactive multi-week schedule grid, intelligent syllabus-driven draft generator, and conflict-free room allocations.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Select
            value={selectedTerm}
            onChange={(e) => setSelectedTerm(e.target.value)}
            className="text-xs font-semibold h-9"
          >
            <option value="Spring 2026">Spring Term 2026</option>
            <option value="Fall 2025">Fall Term 2025</option>
          </Select>

          <Button
            size="sm"
            onClick={() => {
              setEditingSlot(null)
              setFormData({
                subject_id: subjects[0]?.id || 'sub-1',
                day_of_week: selectedDay,
                start_time: '10:00',
                end_time: '11:00',
                room: 'Room 402, Block C',
                section: 'A',
                status: 'scheduled',
              })
              setIsAddModalOpen(true)
            }}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Class Slot
          </Button>
        </div>
      </div>

      <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />

      {/* ============================================================
          TAB 1: WEEKLY SCHEDULE GRID
         ============================================================ */}
      {activeTab === 'grid' && (
        <div className="space-y-4">
          {/* Day & Week Selectors */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
              {DAYS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setSelectedDay(d.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedDay === d.id
                      ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)] self-end sm:self-auto">
              <span>Term: <strong className="text-[var(--text-primary)]">{selectedTerm}</strong></span>
              <span>·</span>
              <span>Total Slots: <strong className="text-[var(--text-primary)]">{schedule.filter((s) => !s.is_deleted).length}</strong></span>
            </div>
          </div>

          {/* Slots List */}
          <div className="space-y-3">
            {isLoading ? (
              <div className="p-12 text-center text-xs text-[var(--text-muted)] bento-card">
                Loading schedule...
              </div>
            ) : currentSlots.length === 0 ? (
              <div className="bento-card p-12 text-center space-y-2">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)]">
                  <Clock className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  No teaching sessions on {DAYS.find((d) => d.id === selectedDay)?.label}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Use the "Add Class Slot" button or generate an automated syllabus draft.
                </p>
              </div>
            ) : (
              currentSlots.map((slot) => {
                const isCancelled = slot.status === 'cancelled'
                const isRescheduled = slot.status === 'rescheduled'

                return (
                  <div
                    key={slot.id}
                    className={`bento-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--border-strong)] transition-all ${
                      isCancelled ? 'opacity-60 bg-red-500/5 border-red-500/20' : ''
                    }`}
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="solid">{slot.subject?.code || 'CS601'}</Badge>
                        <span className="mono-pill text-[10px] font-bold">Sec {slot.section}</span>
                        <span
                          className={`mono-pill text-[10px] font-bold uppercase ${
                            isCancelled
                              ? 'bg-red-500/10 text-red-500 border-red-500/30'
                              : isRescheduled
                              ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                              : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          }`}
                        >
                          {slot.status || 'SCHEDULED'}
                        </span>
                        {slot.notes && (
                          <span className="mono-pill text-[10px] text-[var(--text-secondary)]">
                            📖 {slot.notes}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-[var(--text-primary)]">
                        {slot.subject?.name || 'Distributed Systems'}
                      </h3>

                      <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] pt-0.5 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          <span className="font-mono font-bold text-[var(--text-primary)]">
                            {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
                          </span>
                        </span>
                        <span className="flex items-center gap-1 font-mono">
                          <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          <span>{slot.room}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setEditingSlot(slot)
                          setFormData({
                            subject_id: slot.subject_id,
                            day_of_week: slot.day_of_week,
                            start_time: slot.start_time,
                            end_time: slot.end_time,
                            room: slot.room,
                            section: slot.section,
                            status: slot.status || 'scheduled',
                          })
                        }}
                        leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                      >
                        Edit Slot
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setSlotToDelete(slot)}
                        leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 2: SYLLABUS-DRIVEN AUTO-SCHEDULER
         ============================================================ */}
      {activeTab === 'auto_scheduler' && (
        <div className="space-y-6">
          {/* Syllabus Progress Stats Banner */}
          {syllabusProgress && (
            <Card className="p-5 sm:p-6 space-y-4 bg-gradient-to-br from-[var(--bg-card)] to-[var(--bg-card-muted)]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="solid">{syllabusProgress.subject_code}</Badge>
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      {syllabusProgress.subject_name} · Syllabus Delivery Status
                    </h3>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Automatic lecture slot generator calculates optimal distribution based on remaining uncompleted topics.
                  </p>
                </div>

                <Button
                  onClick={handleGenerateAutoDraft}
                  isLoading={isGenerating}
                  leftIcon={<Sparkles className="w-4 h-4 text-amber-400" />}
                  className="w-full sm:w-auto"
                >
                  Generate Auto-Schedule Draft
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-muted)] font-medium">Syllabus Covered</span>
                  <p className="text-lg font-bold font-mono text-emerald-500">
                    {syllabusProgress.coverage_percentage}%
                  </p>
                  <span className="text-[10px] text-[var(--text-secondary)]">
                    {syllabusProgress.completed_topics} / {syllabusProgress.total_topics} units
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-muted)] font-medium">Pending Topics</span>
                  <p className="text-lg font-bold font-mono text-amber-500">
                    {syllabusProgress.pending_topics + syllabusProgress.in_progress_topics} units
                  </p>
                  <span className="text-[10px] text-[var(--text-secondary)]">Awaiting lecture slots</span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-muted)] font-medium">Estimated Hours Needed</span>
                  <p className="text-lg font-bold font-mono text-[var(--text-primary)]">
                    ~{syllabusProgress.estimated_hours_required} Hours
                  </p>
                  <span className="text-[10px] text-[var(--text-secondary)]">@ 2 hrs per topic</span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-muted)] font-medium">Weekly Target</span>
                  <p className="text-lg font-bold font-mono text-[var(--text-primary)]">
                    {syllabusProgress.credits || 4} Slots/Week
                  </p>
                  <span className="text-[10px] text-[var(--text-secondary)]">Based on 4 Credits</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 bg-[var(--bg-card-muted)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${syllabusProgress.coverage_percentage}%` }}
                />
              </div>
            </Card>
          )}

          {/* Generated Draft Output */}
          {autoDraft && (
            <div className="space-y-4 animate-in slide-in-from-bottom duration-300">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">
                      Proposed Timetable Draft Ready ({autoDraft.totalLecturesScheduled} slots generated)
                    </h4>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {autoDraft.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button variant="secondary" size="sm" onClick={() => setAutoDraft(null)}>
                    Discard
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setIsPublishModalOpen(true)}
                    leftIcon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    Publish to Timetable
                  </Button>
                </div>
              </div>

              {/* Slots table preview */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  Proposed Weekly Lecture Allocation
                </h4>
                {autoDraft.generatedSlots.map((slot, idx) => (
                  <div
                    key={idx}
                    className="bento-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-emerald-500/20"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="mono-pill text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border-emerald-500/30">
                          {DAYS.find((d) => d.id === slot.day_of_week)?.label}
                        </span>
                        <Badge variant="solid">{slot.subject_code}</Badge>
                        <span className="mono-pill text-[10px] font-bold">Sec {slot.section}</span>
                      </div>
                      <p className="text-xs font-bold text-[var(--text-primary)]">
                        Topic: {slot.topic_covered}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] font-mono">
                      <span>{slot.start_time} - {slot.end_time}</span>
                      <span>·</span>
                      <span>{slot.room}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          TAB 3: RECENTLY DELETED (RECYCLE BIN)
         ============================================================ */}
      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Timetable"
          items={deletedSlots}
          onRestore={handleRestoreSlot}
          onPermanentDelete={handlePermanentDeleteSlot}
          isLoading={isLoading}
        />
      )}

      {/* Add / Edit Slot Modal */}
      <Modal
        isOpen={isAddModalOpen || Boolean(editingSlot)}
        onClose={() => {
          setIsAddModalOpen(false)
          setEditingSlot(null)
        }}
        title={editingSlot ? 'Edit Timetable Class Slot' : 'Add Timetable Class Slot'}
        subtitle="Configure day, lecture timing, venue, and section"
        maxWidth="md"
      >
        <form onSubmit={handleSaveSlot} className="space-y-4">
          <Select
            label="Subject / Course"
            value={formData.subject_id}
            onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code}) - {s.credits} Credits
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Day of Week"
              value={formData.day_of_week}
              onChange={(e) => setFormData({ ...formData, day_of_week: Number(e.target.value) })}
            >
              {DAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </Select>
            <Select
              label="Section / Batch"
              value={formData.section}
              onChange={(e) => setFormData({ ...formData, section: e.target.value })}
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Start Time"
              type="time"
              required
              value={formData.start_time}
              onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
            />
            <Input
              label="End Time"
              type="time"
              required
              value={formData.end_time}
              onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
            />
          </div>

          <Input
            label="Classroom / Lab Venue"
            required
            placeholder="e.g. Room 402, Block C"
            value={formData.room}
            onChange={(e) => setFormData({ ...formData, room: e.target.value })}
          />

          <Select
            label="Class Status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
          >
            <option value="scheduled">Scheduled</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="cancelled">Cancelled</option>
          </Select>

          {clashWarning && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{clashWarning}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setIsAddModalOpen(false)
                setEditingSlot(null)
              }}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              {editingSlot ? 'Save Adjustments' : 'Commit Slot'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ActionConfirmModal
        isOpen={Boolean(slotToDelete)}
        onClose={() => setSlotToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Timetable Slot"
        message={`Are you sure you want to remove ${slotToDelete?.subject?.code || 'this lecture'} (${slotToDelete?.start_time} - ${slotToDelete?.end_time})?`}
        confirmText="Move to Trash"
        variant="danger"
        subtext="You can restore this slot at any time from the Recently Deleted tab."
        isLoading={isSubmitting}
      />

      {/* Publish Auto-Schedule Draft Confirmation Modal */}
      <ActionConfirmModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        onConfirm={handlePublishDraft}
        title="Publish Syllabus-Driven Timetable"
        message={`Are you sure you want to commit these ${autoDraft?.totalLecturesScheduled || 0} proposed slots to the master timetable for ${selectedTerm}?`}
        confirmText="Publish Live Schedule"
        variant="primary"
        subtext="Once published, these classes will be visible to all enrolled students and faculty members."
        isLoading={isSubmitting}
      />
    </div>
  )
}
