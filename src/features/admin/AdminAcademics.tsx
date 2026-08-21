import { useState } from 'react'
import { CalendarDays, Clock, BookOpen, User, Plus } from 'lucide-react'
import { MOCK_TIMETABLE, MOCK_SUBJECTS } from '@/lib/mockData'
import { formatTime } from '@/lib/utils'

export function AdminAcademics() {
  const [selectedSection, setSelectedSection] = useState('A')

  const timetable = MOCK_TIMETABLE.filter(t => t.section === selectedSection)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Academic Timetable & Calendars</h1>
          <p className="text-xs text-slate-500 mt-1">Master timetable coordinator, slot allocations, and classroom assignments</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none"
          >
            <option value="A">CSE Section A</option>
            <option value="B">CSE Section B</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 font-bold text-sm text-slate-800">
          Weekly Master Schedule (Section {selectedSection})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Day</th>
                <th className="py-3 px-4">Time Slot</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Faculty</th>
                <th className="py-3 px-4">Room</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {timetable.map((t) => {
                const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
                return (
                  <tr key={t.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 font-bold text-slate-700">{days[(t.day_of_week - 1) % 6]}</td>
                    <td className="py-3.5 px-4 text-slate-600">{formatTime(t.start_time)} - {formatTime(t.end_time)}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{t.subject?.name} ({t.subject?.code})</td>
                    <td className="py-3.5 px-4 text-slate-600">{t.faculty?.profile.name}</td>
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-700">Room {t.room}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
