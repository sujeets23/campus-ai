import { useState } from 'react'
import { BookOpen, CalendarDays, Clock, User, Award, Layers } from 'lucide-react'
import { MOCK_SUBJECTS, MOCK_TIMETABLE } from '@/lib/mockData'
import { formatTime } from '@/lib/utils'

const DAYS = [
  { id: 1, name: 'Monday' },
  { id: 2, name: 'Tuesday' },
  { id: 3, name: 'Wednesday' },
  { id: 4, name: 'Thursday' },
  { id: 5, name: 'Friday' },
  { id: 6, name: 'Saturday' },
]

export function StudentAcademics() {
  const [activeTab, setActiveTab] = useState<'timetable' | 'courses'>('timetable')
  const [selectedDay, setSelectedDay] = useState(1)

  const currentDayClasses = MOCK_TIMETABLE
    .filter((t) => t.day_of_week === selectedDay && t.section === 'A')
    .sort((a, b) => a.start_time.localeCompare(b.start_time))

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Academics & Schedule</h1>
          <p className="text-xs text-slate-500 mt-1">Semester 6 • B.Tech Computer Science & Engineering</p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-200/70 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('timetable')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'timetable' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Weekly Timetable
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'courses' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Enrolled Subjects ({MOCK_SUBJECTS.length})
          </button>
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
                className={`p-3 rounded-2xl border text-center transition-all ${
                  selectedDay === d.id
                    ? 'bg-indigo-600 border-indigo-600 text-white font-bold shadow-sm'
                    : 'bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50 font-medium'
                }`}
              >
                <span className="text-xs">{d.name}</span>
              </button>
            ))}
          </div>

          {/* Classes Grid */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-indigo-600" />
              <span>Schedule for {DAYS.find(d => d.id === selectedDay)?.name}</span>
            </h2>

            {currentDayClasses.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No lectures or lab sessions scheduled on this day.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {currentDayClasses.map((cls) => (
                  <div key={cls.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col justify-between space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                          {cls.subject?.code}
                        </span>
                        <h3 className="text-xs font-bold text-slate-900 mt-1.5">{cls.subject?.name}</h3>
                      </div>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                        Room {cls.room}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200/60">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{formatTime(cls.start_time)} - {formatTime(cls.end_time)}</span>
                      </div>
                      <div className="flex items-center gap-1 font-medium text-slate-700">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>{cls.faculty?.profile.name}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Enrolled Subjects List */
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MOCK_SUBJECTS.map((sub) => (
            <div key={sub.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4 hover:border-indigo-200 transition-all">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                    {sub.code}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                    <Award className="w-3 h-3 text-amber-500" /> {sub.credits} Credits
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{sub.name}</h3>
                <p className="text-[11px] text-slate-500 capitalize">Type: {sub.subject_type} · Semester {sub.semester}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Department</span>
                <span className="font-semibold text-slate-700">CSE</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
