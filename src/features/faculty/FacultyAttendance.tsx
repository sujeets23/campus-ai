import { useState } from 'react'
import { CheckSquare, Calendar, Users, CheckCircle, XCircle, Clock, Save, CheckCheck } from 'lucide-react'
import { MOCK_STUDENTS, MOCK_SUBJECTS } from '@/lib/mockData'

type AttendanceStatus = 'present' | 'absent' | 'late'

export function FacultyAttendance() {
  const [subjectId, setSubjectId] = useState(MOCK_SUBJECTS[0]?.id ?? 'sub-1')
  const [section, setSection] = useState('A')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null)

  // Initialize attendance state for each student
  const [attendanceState, setAttendanceState] = useState<Record<string, AttendanceStatus>>(() => {
    const init: Record<string, AttendanceStatus> = {}
    MOCK_STUDENTS.forEach((s) => {
      init[s.id] = 'present'
    })
    return init
  })

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendanceState(prev => ({ ...prev, [studentId]: status }))
  }

  const markAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {}
    MOCK_STUDENTS.forEach((s) => {
      next[s.id] = 'present'
    })
    setAttendanceState(next)
  }

  const handleSaveAttendance = () => {
    setSavedSuccess(`Attendance saved for ${MOCK_STUDENTS.length} students on ${date}!`)
    setTimeout(() => setSavedSuccess(null), 4000)
  }

  const presentCount = Object.values(attendanceState).filter(s => s === 'present').length
  const absentCount = Object.values(attendanceState).filter(s => s === 'absent').length
  const lateCount = Object.values(attendanceState).filter(s => s === 'late').length

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Mark Class Attendance</h1>
          <p className="text-xs text-slate-500 mt-1">Record attendance for lectures and practical laboratory sessions</p>
        </div>

        <button
          onClick={handleSaveAttendance}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-600/20"
        >
          <Save className="w-4 h-4" />
          Save Attendance Sheet
        </button>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          {savedSuccess}
        </div>
      )}

      {/* Controls Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm grid sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject</label>
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
          >
            {MOCK_SUBJECTS.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Section</label>
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="A">Section A</option>
            <option value="B">Section B</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
          />
        </div>
      </div>

      {/* Summary Chips and Batch Action */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="text-emerald-700 bg-emerald-100/70 px-3 py-1 rounded-lg">
            Present: {presentCount}
          </span>
          <span className="text-rose-700 bg-rose-100/70 px-3 py-1 rounded-lg">
            Absent: {absentCount}
          </span>
          <span className="text-amber-700 bg-amber-100/70 px-3 py-1 rounded-lg">
            Late: {lateCount}
          </span>
        </div>

        <button
          onClick={markAllPresent}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl transition-colors"
        >
          <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
          Mark All Present
        </button>
      </div>

      {/* Students Marking Roster */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Student Name</th>
                <th className="py-3.5 px-4">Roll Number</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_STUDENTS.map((st) => {
                const currentStatus = attendanceState[st.id] ?? 'present'
                return (
                  <tr key={st.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block">{st.profile.name}</span>
                      <span className="text-[10px] text-slate-400">{st.profile.email}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{st.roll_no}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleStatusChange(st.id, 'present')}
                          className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                            currentStatus === 'present'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          onClick={() => handleStatusChange(st.id, 'late')}
                          className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                            currentStatus === 'late'
                              ? 'bg-amber-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Late
                        </button>
                        <button
                          onClick={() => handleStatusChange(st.id, 'absent')}
                          className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                            currentStatus === 'absent'
                              ? 'bg-rose-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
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
