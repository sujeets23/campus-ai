import { useState } from 'react'
import { MOCK_RESULTS, MOCK_SUBJECTS } from '@/lib/mockData'
import { useAuth } from '@/features/auth/AuthContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Award, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

const GRADE_COLORS: Record<string, string> = {
  'O': 'bg-purple-50 text-purple-700',
  'A+': 'bg-indigo-50 text-indigo-700',
  'A': 'bg-blue-50 text-blue-700',
  'B+': 'bg-emerald-50 text-emerald-700',
  'B': 'bg-teal-50 text-teal-700',
  'C': 'bg-amber-50 text-amber-700',
  'D': 'bg-orange-50 text-orange-700',
  'F': 'bg-red-50 text-red-700',
}

export function ResultsPage() {
  const { user } = useAuth()
  const studentId = user?.student?.id ?? 'student-1'
  const cgpa = user?.student?.cgpa ?? 0

  const semesters = [...new Set(MOCK_RESULTS.filter(r => r.student_id === studentId).map(r => r.semester))].sort()
  const [activeSemester, setActiveSemester] = useState(semesters[semesters.length - 1] ?? 5)

  const semResults = MOCK_RESULTS.filter(r => r.student_id === studentId && r.semester === activeSemester)
  const sgpa = semResults.length > 0
    ? (semResults.reduce((acc, r) => {
        const subject = MOCK_SUBJECTS.find(s => s.id === r.subject_id)
        return acc + r.grade_point * (subject?.credits ?? 3)
      }, 0) / semResults.reduce((acc, r) => {
        const subject = MOCK_SUBJECTS.find(s => s.id === r.subject_id)
        return acc + (subject?.credits ?? 3)
      }, 0)).toFixed(2)
    : '0.00'

  const chartData = semResults.map(r => ({
    name: r.subject?.code ?? r.subject_id,
    total: r.total,
    max: r.max_total,
  }))

  // Semester SGPA history (mocked)
  const sgpaHistory = [
    { sem: 'Sem 1', sgpa: 8.1 },
    { sem: 'Sem 2', sgpa: 8.4 },
    { sem: 'Sem 3', sgpa: 7.9 },
    { sem: 'Sem 4', sgpa: 8.6 },
    { sem: 'Sem 5', sgpa: parseFloat(sgpa as string) },
  ]

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Academic Results</h1>
        <p className="text-sm text-gray-500 mt-1">View your semester-wise performance</p>
      </div>

      {/* CGPA card */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl p-4 text-white sm:col-span-1">
          <p className="text-indigo-200 text-sm">Cumulative GPA</p>
          <p className="text-4xl font-bold mt-1">{cgpa}</p>
          <div className="flex items-center gap-1 mt-2">
            <Award className="w-3.5 h-3.5 text-indigo-200" />
            <p className="text-xs text-indigo-200">Out of 10.0</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-gray-500 text-sm">Semester GPA</p>
          <p className="text-4xl font-bold text-gray-900 mt-1">{sgpa}</p>
          <p className="text-xs text-gray-400 mt-2">Sem {activeSemester}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-gray-500 text-sm">Subjects</p>
          <p className="text-4xl font-bold text-gray-900 mt-1">{semResults.length}</p>
          <p className="text-xs text-gray-400 mt-2">This semester</p>
        </div>
      </div>

      {/* Semester selector */}
      {semesters.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {semesters.map((sem) => (
            <button
              key={sem}
              onClick={() => setActiveSemester(sem)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all flex-shrink-0',
                activeSemester === sem ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
              )}
            >
              Semester {sem}
            </button>
          ))}
        </div>
      )}

      {/* Results table */}
      {semResults.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <div className="text-4xl mb-3">📊</div>
          <p className="font-semibold text-gray-700">No results yet</p>
          <p className="text-sm text-gray-400 mt-1">Results for Semester {activeSemester} haven't been published yet.</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-50">
              <span className="text-sm font-semibold text-gray-700">Semester {activeSemester} Results</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    {['Subject', 'Code', 'Credits', 'Internal', 'External', 'Total', 'Grade', 'GP'].map((h) => (
                      <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {semResults.map((r) => {
                    const subject = MOCK_SUBJECTS.find(s => s.id === r.subject_id)
                    const pct = Math.round((r.total / r.max_total) * 100)
                    return (
                      <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm text-gray-900">{r.subject?.name ?? subject?.name}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">{r.subject?.code ?? subject?.code}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{subject?.credits ?? 3}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{r.internal_marks}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{r.external_marks}</td>
                        <td className="px-4 py-3">
                          <span className="text-sm font-semibold text-gray-900">{r.total}</span>
                          <span className="text-xs text-gray-400">/{r.max_total}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={cn('text-xs font-bold px-2 py-0.5 rounded-full', GRADE_COLORS[r.grade] ?? 'bg-gray-100 text-gray-700')}>
                            {r.grade}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-700">{r.grade_point}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-gray-50 flex justify-between items-center">
              <span className="text-sm text-gray-500">SGPA</span>
              <span className="text-sm font-bold text-gray-900">{sgpa} / 10.0</span>
            </div>
          </div>

          {/* Performance chart */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-semibold text-gray-700">Marks Distribution</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip formatter={(v) => `${v} marks`} />
                <Bar dataKey="total" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Scored" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* SGPA trend */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-semibold text-gray-700">SGPA Trend</span>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={sgpaHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="sem" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 10]} />
                <Tooltip formatter={(v) => v} />
                <Bar dataKey="sgpa" fill="#10b981" radius={[4, 4, 0, 0]} name="SGPA" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  )
}
