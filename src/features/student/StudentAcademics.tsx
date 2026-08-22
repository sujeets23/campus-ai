import { useState, useEffect } from 'react'
import {
  BookOpen,
  CalendarDays,
  Clock,
  User,
  Award,
  Layers,
  Sparkles,
  MapPin,
  CheckCircle2,
  FileText,
  Radio,
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { timetableService } from '@/services/timetableService'
import { studyMaterialService } from '@/services/studyMaterialService'
import { departmentService } from '@/services/departmentService'
import { formatTime } from '@/lib/utils'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import type { TimetableEntry, Subject, CourseSyllabusProgress } from '@/types'

const DAYS = [
  { id: 1, name: 'Monday', short: 'Mon' },
  { id: 2, name: 'Tuesday', short: 'Tue' },
  { id: 3, name: 'Wednesday', short: 'Wed' },
  { id: 4, name: 'Thursday', short: 'Thu' },
  { id: 5, name: 'Friday', short: 'Fri' },
  { id: 6, name: 'Saturday', short: 'Sat' },
]

export function StudentAcademics() {
  const { user } = useAuth()
  const section = user?.student?.section || 'A'

  const [activeTab, setActiveTab] = useState<'timetable' | 'courses'>('timetable')
  const [selectedDay, setSelectedDay] = useState(() => {
    const d = new Date().getDay()
    return d === 0 ? 1 : d
  })
  const [timetable, setTimetable] = useState<TimetableEntry[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedSyllabus, setSelectedSyllabus] = useState<CourseSyllabusProgress | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [tt, subs] = await Promise.all([
        timetableService.getTimetableForSection(section),
        departmentService.getSubjects(),
      ])
      setTimetable(tt)
      setSubjects(subs)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    const unsubscribe = timetableService.subscribeToTimetable(() => {
      loadData()
    })
    return () => unsubscribe()
  }, [section])

  const handleOpenSyllabus = async (sub: Subject) => {
    const prog = await studyMaterialService.getCourseSyllabusProgress(sub.id)
    setSelectedSyllabus(prog)
  }

  // Calculate Ongoing Class & Next Upcoming Class
  const now = new Date()
  const todayDayNum = now.getDay() === 0 ? 7 : now.getDay()
  const nowMins = now.getHours() * 60 + now.getMinutes()
  const isToday = selectedDay === todayDayNum

  const todayClasses = timetable
    .filter((t) => t.day_of_week === selectedDay && !t.is_deleted)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))

  const ongoingClass = isToday
    ? todayClasses.find((cls) => {
        const [sh, sm] = cls.start_time.split(':').map(Number)
        const [eh, em] = cls.end_time.split(':').map(Number)
        return nowMins >= sh * 60 + sm && nowMins < eh * 60 + em && cls.status !== 'cancelled'
      })
    : null

  const nextUpcomingClass = isToday
    ? todayClasses.find((cls) => {
        const [sh, sm] = cls.start_time.split(':').map(Number)
        return sh * 60 + sm > nowMins && cls.status !== 'cancelled'
      })
    : null

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto text-left animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-500" />
            Academics & Enrolled Coursework
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Section {section} · Semester {user?.student?.current_semester || 6} · B.Tech Computer Science & Engineering
          </p>
        </div>

        <div className="flex bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] rounded-xl p-1">
          <button
            onClick={() => setActiveTab('timetable')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'timetable'
                ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Weekly Schedule
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'courses'
                ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Enrolled Subjects ({subjects.length})
          </button>
        </div>
      </div>

      {/* ============================================================
          TAB 1: TIMETABLE VIEW
         ============================================================ */}
      {activeTab === 'timetable' && (
        <div className="space-y-4">
          {/* Live Indicator Banner */}
          {isToday && (ongoingClass || nextUpcomingClass) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ongoingClass && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="mono-pill text-[10px] bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold border-emerald-500/40 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      CURRENT CLASS
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {formatTime(ongoingClass.start_time)} - {formatTime(ongoingClass.end_time)}
                    </span>
                  </div>
                  <p className="font-bold text-sm text-[var(--text-primary)]">{ongoingClass.subject?.name}</p>
                  <p className="text-xs text-[var(--text-secondary)] font-mono">Room: {ongoingClass.room} · {ongoingClass.faculty?.profile?.name || 'Faculty'}</p>
                </div>
              )}
              {nextUpcomingClass && (
                <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="mono-pill text-[10px] bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-bold border-indigo-500/40">
                      UPCOMING LECTURE
                    </span>
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      Starts {formatTime(nextUpcomingClass.start_time)}
                    </span>
                  </div>
                  <p className="font-bold text-sm text-[var(--text-primary)]">{nextUpcomingClass.subject?.name}</p>
                  <p className="text-xs text-[var(--text-secondary)] font-mono">Room: {nextUpcomingClass.room} · {nextUpcomingClass.faculty?.profile?.name || 'Faculty'}</p>
                </div>
              )}
            </div>
          )}

          {/* Day Selector */}
          <div className="flex gap-1.5 bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] rounded-2xl p-1.5 overflow-x-auto no-scrollbar">
            {DAYS.map((d) => (
              <button
                key={d.id}
                onClick={() => setSelectedDay(d.id)}
                className={`flex-1 min-w-[54px] py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedDay === d.id
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>

          {/* Classes for selected day */}
          <div className="space-y-3">
            {todayClasses.length === 0 ? (
              <div className="bento-card p-12 text-center text-xs text-[var(--text-muted)]">
                No classes scheduled for {DAYS.find((d) => d.id === selectedDay)?.name}.
              </div>
            ) : (
              todayClasses.map((cls) => {
                const isCancelled = cls.status === 'cancelled'
                const isRescheduled = cls.status === 'rescheduled'

                return (
                  <div
                    key={cls.id}
                    className={`bento-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--border-strong)] transition-all ${
                      isCancelled ? 'opacity-60 bg-red-500/5' : ''
                    }`}
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="solid">{cls.subject?.code || 'CS601'}</Badge>
                        <span className="mono-pill text-[10px] font-bold">Sec {cls.section}</span>
                        <span
                          className={`mono-pill text-[10px] font-bold uppercase ${
                            isCancelled
                              ? 'bg-red-500/10 text-red-500 border-red-500/30'
                              : isRescheduled
                              ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                              : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          }`}
                        >
                          {cls.status || 'SCHEDULED'}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-[var(--text-primary)]">{cls.subject?.name}</h3>

                      <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] flex-wrap">
                        <span className="flex items-center gap-1 font-mono font-bold text-[var(--text-primary)]">
                          <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          {formatTime(cls.start_time)} - {formatTime(cls.end_time)}
                        </span>
                        <span className="flex items-center gap-1 font-mono">
                          <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          Room: {cls.room}
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          {cls.faculty?.profile?.name || 'Assigned Professor'}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 2: ENROLLED SUBJECTS & SYLLABUS TRACKER
         ============================================================ */}
      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjects.map((sub) => (
            <Card key={sub.id} hover className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="solid">{sub.code}</Badge>
                  <span className="mono-pill text-[10px] font-bold">{sub.credits} Credits · {sub.subject_type.toUpperCase()}</span>
                </div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{sub.name}</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Department of Computer Science & Engineering · Theory Core
                </p>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-xs font-mono text-[var(--text-muted)]">Verified Curriculum</span>
                <Button size="sm" variant="secondary" onClick={() => handleOpenSyllabus(sub)}>
                  View Syllabus & Delivery
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Syllabus Progress Modal */}
      <Modal
        isOpen={Boolean(selectedSyllabus)}
        onClose={() => setSelectedSyllabus(null)}
        title={`${selectedSyllabus?.subject_name} (${selectedSyllabus?.subject_code})`}
        subtitle="Course curriculum syllabus breakdown and delivery audit"
        maxWidth="lg"
      >
        {selectedSyllabus && (
          <div className="space-y-4 text-left">
            <div className="p-3.5 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-between">
              <div>
                <span className="text-xs text-[var(--text-muted)]">Curriculum Completion</span>
                <p className="text-lg font-bold font-mono text-emerald-500">
                  {selectedSyllabus.coverage_percentage}% Delivered
                </p>
              </div>
              <div className="text-right font-mono text-xs text-[var(--text-secondary)]">
                <p>{selectedSyllabus.completed_topics} / {selectedSyllabus.total_topics} Units Completed</p>
                <p>{selectedSyllabus.pending_topics} Topics Remaining</p>
              </div>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {selectedSyllabus.topics.map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="mono-pill text-[9px] font-bold">{t.unit}</span>
                    <span
                      className={`mono-pill text-[9px] font-bold uppercase ${
                        t.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          : t.status === 'in_progress'
                          ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{t.topic}</h4>
                  {t.notes && <p className="text-[11px] text-[var(--text-secondary)]">{t.notes}</p>}
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-[var(--border-subtle)]">
              <Button size="sm" variant="secondary" onClick={() => setSelectedSyllabus(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
