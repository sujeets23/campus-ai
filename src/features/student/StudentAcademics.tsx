import { useState, useEffect } from 'react'
import {
  BookOpen, CalendarDays, Clock, User, Award, Layers,
  Sparkles, Plus, AlertTriangle, CheckCircle2, X, Trash2,
  FileText, Check
} from 'lucide-react'
import { timetableService, type ClashValidationResult } from '@/services/timetableService'
import { MOCK_SUBJECTS } from '@/lib/mockData'
import { formatTime } from '@/lib/utils'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useToast } from '@/components/ui/Toast'
import type { TimetableEntry, Subject } from '@/types'

const DAYS = [
  { id: 1, name: 'Monday' },
  { id: 2, name: 'Tuesday' },
  { id: 3, name: 'Wednesday' },
  { id: 4, name: 'Thursday' },
  { id: 5, name: 'Friday' },
  { id: 6, name: 'Saturday' },
]

export function StudentAcademics() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState<'timetable' | 'courses'>('timetable')
  const [selectedDay, setSelectedDay] = useState(1)
  const [timetable, setTimetable] = useState<TimetableEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Add Class Modal
  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState({
    subject_id: MOCK_SUBJECTS[0]?.id || 'sub-1',
    day_of_week: 1,
    start_time: '09:00',
    end_time: '10:00',
    room: 'Room 402, Block C',
    section: 'A',
  })
  const [clashWarning, setClashWarning] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // View Syllabus Modal
  const [selectedCourseForSyllabus, setSelectedCourseForSyllabus] = useState<Subject | null>(null)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const data = await timetableService.getTimetableForSection('A')
      setTimetable(data)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Validate clash whenever form values change
  useEffect(() => {
    if (showAddModal) {
      const result = timetableService.validateClassClash(formData, timetable)
      if (result.hasClash) {
        setClashWarning(result.message || 'Time slot clashes with another lecture.')
      } else {
        setClashWarning(null)
      }
    }
  }, [formData, timetable, showAddModal])

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault()
    const clash = timetableService.validateClassClash(formData, timetable)
    if (clash.hasClash) {
      toast.error('Schedule Clash Detected', clash.message || 'Please pick a different time.')
      setClashWarning(clash.message || 'Clash detected.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await timetableService.addTimetableEntry(formData)
      if (res.success && res.entry) {
        setTimetable([...timetable, res.entry])
        toast.success('Lecture Added', 'Class slot has been successfully scheduled without clashes.')
        setShowAddModal(false)
        setFormData({
          subject_id: MOCK_SUBJECTS[0]?.id || 'sub-1',
          day_of_week: selectedDay,
          start_time: '14:00',
          end_time: '15:00',
          room: 'Room 304, Block B',
          section: 'A',
        })
      } else {
        toast.error('Failed to add class', res.error)
      }
    } catch (err: any) {
      toast.error('Error scheduling class', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteClass = async (id: string) => {
    await timetableService.deleteTimetableEntry(id)
    setTimetable(timetable.filter((t) => t.id !== id))
    toast.success('Slot Removed', 'Lecture slot deleted from your timetable.')
  }

  const currentDayClasses = timetable
    .filter((t) => t.day_of_week === selectedDay)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Academics & Timetable
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Semester 6 · B.Tech Computer Science & Engineering · Section A
          </p>
        </div>

        {/* Tab switcher & Action */}
        <div className="flex items-center gap-3">
          <div className="flex bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] p-1 rounded-2xl w-fit shadow-sm">
            <button
              onClick={() => setActiveTab('timetable')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'timetable'
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm font-bold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Weekly Schedule
            </button>
            <button
              onClick={() => setActiveTab('courses')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'courses'
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm font-bold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Enrolled Subjects ({MOCK_SUBJECTS.length})
            </button>
          </div>

          {activeTab === 'timetable' && (
            <Button
              size="sm"
              onClick={() => {
                setFormData((prev) => ({ ...prev, day_of_week: selectedDay }))
                setShowAddModal(true)
              }}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Elective / Class
            </Button>
          )}
        </div>
      </div>

      {activeTab === 'timetable' ? (
        <div className="space-y-4">
          {/* Day selection */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {DAYS.map((d) => (
              <button
                key={d.id}
                onClick={() => setSelectedDay(d.id)}
                className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                  selectedDay === d.id
                    ? 'bg-black border-black dark:bg-white dark:border-white text-white dark:text-black font-bold shadow-md scale-[1.02]'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium'
                }`}
              >
                <span className="text-xs">{d.name}</span>
              </button>
            ))}
          </div>

          {/* Classes Grid */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[var(--text-primary)]" />
                <span>Schedule for {DAYS.find((d) => d.id === selectedDay)?.name}</span>
              </h2>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                {currentDayClasses.length} Scheduled Slots
              </span>
            </div>

            {currentDayClasses.length === 0 ? (
              <div className="py-12 text-center text-xs text-[var(--text-muted)]">
                No lectures or lab sessions scheduled on this day.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {currentDayClasses.map((cls) => (
                  <div
                    key={cls.id}
                    className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card-muted)] hover:border-[var(--border-strong)] transition-all flex flex-col justify-between space-y-3 group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="mono-pill text-[10px] font-bold">
                          {cls.subject?.code || 'CS601'}
                        </span>
                        <h3 className="text-xs font-bold text-[var(--text-primary)] mt-2">
                          {cls.subject?.name || 'Distributed Systems'}
                        </h3>
                      </div>
                      <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                        Room {cls.room}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1.5 font-mono">
                        <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>
                          {formatTime(cls.start_time)} – {formatTime(cls.end_time)}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteClass(cls.id)}
                        className="text-[11px] text-[var(--text-muted)] hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                        title="Remove slot"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Enrolled Courses Tab */
        <div className="grid md:grid-cols-2 gap-4">
          {MOCK_SUBJECTS.map((sub) => (
            <div
              key={sub.id}
              className="bento-card p-6 space-y-4 hover:border-[var(--border-strong)] transition-all flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="mono-pill text-[10px] uppercase font-bold">{sub.code}</span>
                  <span className="mono-pill text-[10px] font-mono">{sub.credits} Credits</span>
                </div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{sub.name}</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Semester {sub.semester} · {sub.subject_type.toUpperCase()} Course
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-[11px] text-[var(--text-muted)]">Instruction Active</span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSelectedCourseForSyllabus(sub as Subject)}
                  rightIcon={<FileText className="w-3.5 h-3.5" />}
                >
                  View Syllabus
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD CLASS / ELECTIVE WITH CLASH PREVENTION MODAL */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Schedule Class / Custom Slot"
        subtitle="Automatic clash detection against existing lectures"
        maxWidth="lg"
      >
        <form onSubmit={handleAddClass} className="space-y-4">
          {clashWarning && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-start gap-2.5 text-xs text-red-500 font-semibold animate-in fade-in">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Schedule Conflict Detected</strong>
                <span>{clashWarning}</span>
              </div>
            </div>
          )}

          <Select
            label="Course / Subject"
            value={formData.subject_id}
            onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
          >
            {MOCK_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code}: {s.name}
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Day of Week"
              value={formData.day_of_week}
              onChange={(e) => setFormData({ ...formData, day_of_week: parseInt(e.target.value) || 1 })}
            >
              {DAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>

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
            label="Classroom / Lab Location"
            required
            value={formData.room}
            onChange={(e) => setFormData({ ...formData, room: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!!clashWarning}
              isLoading={isSubmitting}
              leftIcon={<Check className="w-3.5 h-3.5" />}
            >
              Confirm & Save Class
            </Button>
          </div>
        </form>
      </Modal>

      {/* VIEW SYLLABUS MODAL */}
      <Modal
        isOpen={!!selectedCourseForSyllabus}
        onClose={() => setSelectedCourseForSyllabus(null)}
        title={`Course Syllabus: ${selectedCourseForSyllabus?.name}`}
        subtitle={`${selectedCourseForSyllabus?.code} · ${selectedCourseForSyllabus?.credits} Credits · Semester ${selectedCourseForSyllabus?.semester}`}
        maxWidth="2xl"
      >
        {selectedCourseForSyllabus && (
          <div className="space-y-4 text-left">
            <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">
                Course Objectives
              </h4>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                Provide foundational theoretical knowledge and engineering best practices in {selectedCourseForSyllabus.name}. Students gain hands-on implementation exposure through laboratory exercises and mini-projects.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">
                Unit Modules & Syllabus Topics
              </h4>
              <div className="space-y-2 text-xs">
                <div className="p-3 bg-[var(--bg-card)] rounded-xl border border-[var(--border-subtle)] space-y-1">
                  <span className="font-bold text-[var(--text-primary)] font-mono">Unit 1: Foundations & Core Concepts</span>
                  <p className="text-[var(--text-secondary)]">Architectural models, layered design, state management, and baseline requirements.</p>
                </div>
                <div className="p-3 bg-[var(--bg-card)] rounded-xl border border-[var(--border-subtle)] space-y-1">
                  <span className="font-bold text-[var(--text-primary)] font-mono">Unit 2: Protocols & Advanced Algorithms</span>
                  <p className="text-[var(--text-secondary)]">Consensus algorithms, routing optimizations, fault tolerance, and concurrency models.</p>
                </div>
                <div className="p-3 bg-[var(--bg-card)] rounded-xl border border-[var(--border-subtle)] space-y-1">
                  <span className="font-bold text-[var(--text-primary)] font-mono">Unit 3: Applied Systems & Performance Tuning</span>
                  <p className="text-[var(--text-secondary)]">Benchmarking, profiling, cloud integration, security guarantees, and real-world case studies.</p>
                </div>
              </div>
            </div>

            <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] text-xs space-y-1">
              <span className="font-bold text-[var(--text-primary)] font-mono">Recommended Textbooks:</span>
              <p className="text-[var(--text-secondary)]">1. Standard University Edition Engineering Handbook (2024)</p>
              <p className="text-[var(--text-secondary)]">2. Advanced Technical Reference Manual, IEEE Press</p>
            </div>

            <div className="flex justify-end pt-2 border-t border-[var(--border-subtle)]">
              <Button variant="secondary" size="sm" onClick={() => setSelectedCourseForSyllabus(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
