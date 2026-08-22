import { useState } from 'react'
import { CalendarDays, Clock, MapPin, User } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, formatTime } from '@/lib/utils'
import { useTimetable, useFacultyTimetable } from '@/hooks/useCampusData'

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

  const { data: studentTimetable = [] } = useTimetable(section)
  const { data: facultyTimetable = [] } = useFacultyTimetable(facultyId || '')

  const rawTimetable = facultyId ? facultyTimetable : studentTimetable

  const getClassesForDay = (dayIndex: number) => {
    return rawTimetable
      .filter((t) => t.day_of_week === dayIndex + 1)
      .sort((a, b) => a.start_time.localeCompare(b.start_time))
  }

  const todayClasses = getClassesForDay(activeDay)
  const todayDayNum = new Date().getDay()
  const todayIndex = todayDayNum === 0 ? -1 : todayDayNum - 1

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Academic Timetable</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          {student ? `Section ${section} · Semester ${student.current_semester}` : faculty ? `Faculty Schedule` : ''}
        </p>
      </div>

      {/* Day selector */}
      <div className="flex gap-1.5 bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] rounded-2xl p-1.5 overflow-x-auto">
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
        <div className="flex items-center gap-2 text-[var(--text-primary)]">
          <CalendarDays className="w-4 h-4" />
          <span className="font-bold text-sm">{DAYS[activeDay]}</span>
          {activeDay === todayIndex && (
            <span className="mono-pill text-xs font-mono">Today</span>
          )}
        </div>

        {todayClasses.length === 0 ? (
          <div className="text-center py-16 bento-card">
            <p className="text-[var(--text-primary)] font-medium">No classes scheduled on {DAYS[activeDay]}</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Enjoy the day!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {todayClasses.map((cls) => {
              const now = new Date()
              const [sh, sm] = cls.start_time.split(':').map(Number)
              const [eh, em] = cls.end_time.split(':').map(Number)
              const startMins = sh * 60 + sm
              const endMins = eh * 60 + em
              const nowMins = now.getHours() * 60 + now.getMinutes()
              const isOngoing = activeDay === todayIndex && nowMins >= startMins && nowMins < endMins
              const isPast = activeDay === todayIndex && nowMins >= endMins

              return (
                <div
                  key={cls.id}
                  className={cn(
                    'flex gap-4 p-4 rounded-2xl border transition-all bento-card',
                    isPast && 'opacity-60',
                    isOngoing && 'border-black dark:border-white ring-1 ring-black dark:ring-white'
                  )}
                >
                  <div className="flex flex-col items-center min-w-[64px] gap-1">
                    <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span className="text-xs font-mono font-bold text-[var(--text-primary)]">{formatTime(cls.start_time)}</span>
                    <div className="w-px flex-1 bg-[var(--border-subtle)]" />
                    <span className="text-xs font-mono text-[var(--text-muted)]">{formatTime(cls.end_time)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-[var(--text-primary)]">{cls.subject?.name}</p>
                        <p className="text-xs text-[var(--text-secondary)] font-mono">{cls.subject?.code} · {cls.subject?.subject_type}</p>
                      </div>
                      {isOngoing && (
                        <span className="mono-pill text-[10px] font-bold">
                          <span className="green-dot" /> LIVE
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3 text-[var(--text-muted)]" />
                        {cls.faculty?.profile?.name || 'Faculty'}
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <MapPin className="w-3 h-3 text-[var(--text-muted)]" />
                        Room {cls.room}
                      </span>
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
          Weekly Overview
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
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'hover:bg-[var(--bg-card-muted)] hover:border-[var(--border-subtle)]'
                )}
              >
                <span className="text-xs font-mono font-medium">{DAY_LABELS[i]}</span>
                <span className="text-lg font-bold font-mono">{classes.length}</span>
                <span className="text-[10px] opacity-70">class{classes.length !== 1 ? 'es' : ''}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
