import { useState, useEffect } from 'react'
import {
  CalendarDays,
  Clock,
  MapPin,
  User,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Radio,
  BookOpen,
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, formatTime } from '@/lib/utils'
import { timetableService } from '@/services/timetableService'
import { Badge } from '@/components/ui/Badge'
import type { TimetableEntry } from '@/types'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function TimetablePage() {
  const { user } = useAuth()
  const student = user?.student
  const faculty = user?.faculty
  const section = student?.section ?? 'A'
  const facultyId = faculty?.id

  const [activeDay, setActiveDay] = useState(() => {
    const day = new Date().getDay()
    return day === 0 ? 0 : day - 1 // Monday = 0
  })

  const [timetable, setTimetable] = useState<TimetableEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadData = async () => {
    setIsLoading(true)
    try {
      if (facultyId) {
        const data = await timetableService.getTimetableForFaculty(facultyId)
        setTimetable(data)
      } else {
        const data = await timetableService.getTimetableForSection(section)
        setTimetable(data)
      }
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
  }, [section, facultyId])

  const getClassesForDay = (dayIndex: number) => {
    return timetable
      .filter((t) => t.day_of_week === dayIndex + 1 && !t.is_deleted)
      .sort((a, b) => a.start_time.localeCompare(b.start_time))
  }

  const todayClasses = getClassesForDay(activeDay)
  const todayDayNum = new Date().getDay()
  const todayIndex = todayDayNum === 0 ? -1 : todayDayNum - 1

  // Calculate Ongoing Class & Next Upcoming Class for Today
  const now = new Date()
  const nowMins = now.getHours() * 60 + now.getMinutes()
  const isViewingToday = activeDay === todayIndex

  const ongoingClass = isViewingToday
    ? todayClasses.find((cls) => {
        const [sh, sm] = cls.start_time.split(':').map(Number)
        const [eh, em] = cls.end_time.split(':').map(Number)
        return nowMins >= sh * 60 + sm && nowMins < eh * 60 + em && cls.status !== 'cancelled'
      })
    : null

  const nextUpcomingClass = isViewingToday
    ? todayClasses.find((cls) => {
        const [sh, sm] = cls.start_time.split(':').map(Number)
        return sh * 60 + sm > nowMins && cls.status !== 'cancelled'
      })
    : null

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto text-left animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-indigo-500" />
            Academic Timetable & Class Schedule
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {student
              ? `Current active week schedule strictly filtered to Section ${section} · Semester ${student.current_semester}`
              : faculty
              ? `Assigned teaching schedule across departments`
              : 'Institutional schedule overview'}
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
          <span className="mono-pill text-[10px]">Active Term: Spring 2026</span>
          <span className="mono-pill text-[10px]">Section {section}</span>
        </div>
      </div>

      {/* Live Ongoing / Next Class Banner */}
      {isViewingToday && (ongoingClass || nextUpcomingClass) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ongoingClass && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-[10px] bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold border-emerald-500/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  CURRENTLY ONGOING
                </span>
                <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {formatTime(ongoingClass.start_time)} - {formatTime(ongoingClass.end_time)}
                </span>
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {ongoingClass.subject?.name} ({ongoingClass.subject?.code})
              </h3>
              <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                <span className="flex items-center gap-1 font-mono">
                  <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                  Room: {ongoingClass.room}
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-emerald-500" />
                  {ongoingClass.faculty?.profile?.name || 'Faculty Instructor'}
                </span>
              </div>
            </div>
          )}

          {nextUpcomingClass && (
            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-[10px] bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-bold border-indigo-500/40">
                  NEXT UPCOMING LECTURE
                </span>
                <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  Starts at {formatTime(nextUpcomingClass.start_time)}
                </span>
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {nextUpcomingClass.subject?.name} ({nextUpcomingClass.subject?.code})
              </h3>
              <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                <span className="flex items-center gap-1 font-mono">
                  <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                  Venue: {nextUpcomingClass.room}
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-indigo-500" />
                  {nextUpcomingClass.faculty?.profile?.name || 'Instructor'}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Day selector */}
      <div className="flex gap-1.5 bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] rounded-2xl p-1.5 overflow-x-auto no-scrollbar">
        {DAYS.map((day, i) => (
          <button
            key={day}
            onClick={() => setActiveDay(i)}
            className={cn(
              'flex-1 min-w-[52px] py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer',
              activeDay === i
                ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            {DAY_LABELS[i]}
          </button>
        ))}
      </div>

      {/* Classes for selected day */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[var(--text-primary)]">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-indigo-500" />
            <span className="font-bold text-sm">{DAYS[activeDay]}</span>
            {activeDay === todayIndex && (
              <span className="mono-pill text-xs font-mono font-bold bg-indigo-500/10 text-indigo-500 border-indigo-500/30">
                Today
              </span>
            )}
          </div>
          <span className="text-xs text-[var(--text-muted)] font-mono">
            {todayClasses.length} {todayClasses.length === 1 ? 'class' : 'classes'} scheduled
          </span>
        </div>

        {todayClasses.length === 0 ? (
          <div className="text-center py-16 bento-card space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)]">
              <CalendarDays className="w-6 h-6" />
            </div>
            <p className="text-[var(--text-primary)] font-semibold">No lectures scheduled on {DAYS[activeDay]}</p>
            <p className="text-xs text-[var(--text-muted)]">Enjoy your day or use this time for revision!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {todayClasses.map((cls) => {
              const [sh, sm] = cls.start_time.split(':').map(Number)
              const [eh, em] = cls.end_time.split(':').map(Number)
              const startMins = sh * 60 + sm
              const endMins = eh * 60 + em
              const isOngoing = isViewingToday && nowMins >= startMins && nowMins < endMins
              const isPast = isViewingToday && nowMins >= endMins
              const isCancelled = cls.status === 'cancelled'
              const isRescheduled = cls.status === 'rescheduled'

              return (
                <div
                  key={cls.id}
                  className={cn(
                    'flex gap-4 p-4.5 rounded-2xl border transition-all bento-card',
                    isPast && 'opacity-60',
                    isOngoing && 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-500/5',
                    isCancelled && 'opacity-50 bg-red-500/5 border-red-500/20'
                  )}
                >
                  <div className="flex flex-col items-center min-w-[64px] gap-1">
                    <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span className="text-xs font-mono font-bold text-[var(--text-primary)]">
                      {formatTime(cls.start_time)}
                    </span>
                    <div className="w-px flex-1 bg-[var(--border-subtle)]" />
                    <span className="text-xs font-mono text-[var(--text-muted)]">
                      {formatTime(cls.end_time)}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm text-[var(--text-primary)]">
                            {cls.subject?.name}
                          </p>
                          <Badge variant="solid">{cls.subject?.code}</Badge>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] font-mono mt-0.5">
                          {cls.subject?.credits} Credits · {cls.subject?.subject_type || 'Theory'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {isOngoing && (
                          <span className="mono-pill text-[10px] font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/40 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            LIVE NOW
                          </span>
                        )}
                        <span
                          className={cn(
                            'mono-pill text-[10px] font-bold uppercase',
                            isCancelled
                              ? 'bg-red-500/10 text-red-500 border-red-500/30'
                              : isRescheduled
                              ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                              : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          )}
                        >
                          {cls.status || 'SCHEDULED'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-4 text-xs text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>{cls.faculty?.profile?.name || 'Assigned Instructor'}</span>
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>Room: <strong>{cls.room}</strong></span>
                      </span>
                      {cls.notes && (
                        <span className="mono-pill text-[10px] text-[var(--text-muted)]">
                          📖 {cls.notes}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Weekly overview */}
      <div className="bento-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] font-bold text-xs text-[var(--text-primary)]">
          Weekly Roster Overview
        </div>
        <div className="p-4 grid grid-cols-3 sm:grid-cols-6 gap-2">
          {DAYS.map((day, i) => {
            const classes = getClassesForDay(i)
            return (
              <button
                key={day}
                onClick={() => setActiveDay(i)}
                className={cn(
                  'flex flex-col items-center gap-1 p-3 rounded-2xl transition-all border border-transparent cursor-pointer',
                  activeDay === i
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                    : 'hover:bg-[var(--bg-card-muted)] hover:border-[var(--border-subtle)]'
                )}
              >
                <span className="text-xs font-mono font-medium">{DAY_LABELS[i]}</span>
                <span className="text-lg font-bold font-mono">{classes.length}</span>
                <span className="text-[10px] opacity-70">lecture{classes.length !== 1 ? 's' : ''}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
