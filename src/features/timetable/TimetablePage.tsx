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

  // Color map for subjects
  const SUBJECT_COLORS = [
    'bg-indigo-50 border-indigo-200 text-indigo-700',
    'bg-emerald-50 border-emerald-200 text-emerald-700',
    'bg-amber-50 border-amber-200 text-amber-700',
    'bg-blue-50 border-blue-200 text-blue-700',
    'bg-purple-50 border-purple-200 text-purple-700',
    'bg-rose-50 border-rose-200 text-rose-700',
  ]
  const subjectColorMap: Record<string, string> = {}
  let colorIdx = 0

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Timetable</h1>
        <p className="text-sm text-gray-500 mt-1">
          {student ? `Section ${section} · Semester ${student.current_semester}` : faculty ? `Faculty schedule` : ''}
        </p>
      </div>

      {/* Day selector */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto">
        {DAYS.map((day, i) => (
          <button
            key={day}
            onClick={() => setActiveDay(i)}
            className={cn(
              'flex-1 min-w-[52px] py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap',
              activeDay === i
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700',
              i === todayIndex && activeDay !== i && 'text-indigo-600'
            )}
          >
            {DAY_LABELS[i]}
            {i === todayIndex && (
              <div className="w-1 h-1 bg-indigo-500 rounded-full mx-auto mt-0.5" />
            )}
          </button>
        ))}
      </div>

      {/* Classes for selected day */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-gray-700">
          <CalendarDays className="w-4 h-4" />
          <span className="font-semibold text-sm">{DAYS[activeDay]}</span>
          {activeDay === todayIndex && (
            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">Today</span>
          )}
        </div>

        {todayClasses.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
            <div className="text-4xl mb-3">🎉</div>
            <p className="text-gray-700 font-medium">No classes on {DAYS[activeDay]}</p>
            <p className="text-sm text-gray-400 mt-1">Enjoy the day!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {todayClasses.map((cls) => {
              if (!subjectColorMap[cls.subject_id]) {
                subjectColorMap[cls.subject_id] = SUBJECT_COLORS[colorIdx++ % SUBJECT_COLORS.length]
              }
              const color = subjectColorMap[cls.subject_id]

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
                    'flex gap-4 p-4 rounded-xl border transition-all',
                    color,
                    isPast && 'opacity-50',
                    isOngoing && 'ring-2 ring-indigo-300 shadow-sm'
                  )}
                >
                  <div className="flex flex-col items-center min-w-[64px] gap-1">
                    <Clock className="w-3.5 h-3.5 opacity-70" />
                    <span className="text-xs font-semibold">{formatTime(cls.start_time)}</span>
                    <div className="w-px flex-1 bg-current opacity-20" />
                    <span className="text-xs opacity-70">{formatTime(cls.end_time)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm">{cls.subject?.name}</p>
                        <p className="text-xs opacity-70">{cls.subject?.code} · {cls.subject?.subject_type}</p>
                      </div>
                      {isOngoing && (
                        <span className="text-xs font-bold px-2 py-0.5 bg-white/60 rounded-full flex-shrink-0">
                          LIVE
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs opacity-80">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {cls.faculty?.profile?.name || 'Faculty'}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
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
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="px-4 py-3 border-b border-gray-50">
          <span className="text-sm font-semibold text-gray-700">Weekly Overview</span>
        </div>
        <div className="p-4 grid grid-cols-3 sm:grid-cols-6 gap-2">
          {DAYS.map((day, i) => {
            const classes = getClassesForDay(i)
            return (
              <button
                key={day}
                onClick={() => setActiveDay(i)}
                className={cn(
                  'flex flex-col items-center gap-1 p-2 rounded-lg transition-all',
                  activeDay === i ? 'bg-indigo-50' : 'hover:bg-gray-50'
                )}
              >
                <span className={cn('text-xs font-medium', i === todayIndex ? 'text-indigo-600' : 'text-gray-500')}>{DAY_LABELS[i]}</span>
                <span className="text-lg font-bold text-gray-900">{classes.length}</span>
                <span className="text-xs text-gray-400">class{classes.length !== 1 ? 'es' : ''}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
