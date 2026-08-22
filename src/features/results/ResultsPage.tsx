import { useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Award, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useResults } from '@/hooks/useCampusData'
import { resultService } from '@/services/resultService'

export function ResultsPage() {
  const { user } = useAuth()
  const studentId = user?.student?.id ?? 'student-1'
  const cgpa = user?.student?.cgpa ?? 8.52

  const { data: allResults = [] } = useResults(studentId)

  const semesters = [...new Set(allResults.map((r) => r.semester))].sort()
  const [activeSemester, setActiveSemester] = useState(5)

  const semResults = allResults.filter((r) => r.semester === activeSemester)
  const sgpa = resultService.calculateSGPA(semResults).toFixed(2)

  const chartData = semResults.map((r) => ({
    name: r.subject?.code ?? r.subject_id,
    total: r.total,
    max: r.max_total,
  }))

  const sgpaHistory = [
    { sem: 'Sem 1', sgpa: 8.1 },
    { sem: 'Sem 2', sgpa: 8.4 },
    { sem: 'Sem 3', sgpa: 7.9 },
    { sem: 'Sem 4', sgpa: 8.6 },
    { sem: 'Sem 5', sgpa: parseFloat(sgpa) || 8.75 },
  ]

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Academic Results</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">View your semester-wise performance</p>
      </div>

      {/* CGPA card */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bento-card p-5 space-y-1 sm:col-span-1">
          <p className="text-[var(--text-secondary)] text-xs font-mono uppercase">Cumulative GPA</p>
          <p className="text-3xl font-bold text-[var(--text-primary)] font-mono mt-1">{cgpa}</p>
          <div className="flex items-center gap-1 mt-2">
            <Award className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <p className="text-xs text-[var(--text-muted)] font-mono">Out of 10.0</p>
          </div>
        </div>
        <div className="bento-card p-5 space-y-1">
          <p className="text-[var(--text-secondary)] text-xs font-mono uppercase">Semester GPA</p>
          <p className="text-3xl font-bold text-[var(--text-primary)] font-mono mt-1">{sgpa}</p>
          <p className="text-xs text-[var(--text-muted)] font-mono mt-2">Sem {activeSemester}</p>
        </div>
        <div className="bento-card p-5 space-y-1">
          <p className="text-[var(--text-secondary)] text-xs font-mono uppercase">Subjects</p>
          <p className="text-3xl font-bold text-[var(--text-primary)] font-mono mt-1">{semResults.length}</p>
          <p className="text-xs text-[var(--text-muted)] font-mono mt-2">This semester</p>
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
                'px-4 py-2 rounded-xl text-xs font-semibold transition-all flex-shrink-0 cursor-pointer',
                activeSemester === sem ? 'mono-btn-primary' : 'mono-btn-secondary'
              )}
            >
              Semester {sem}
            </button>
          ))}
        </div>
      )}

      {/* Results table */}
      {semResults.length === 0 ? (
        <div className="text-center py-16 bento-card">
          <p className="font-semibold text-[var(--text-primary)]">No results yet</p>
          <p className="text-xs text-[var(--text-muted)] mt-1">Results for Semester {activeSemester} haven't been published yet.</p>
        </div>
      ) : (
        <>
          <div className="bento-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--border-subtle)]">
              <span className="text-xs font-bold text-[var(--text-primary)]">Semester {activeSemester} Results</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[var(--bg-card-muted)] border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase text-[10px] font-mono">
                    {['Subject', 'Code', 'Credits', 'Internal', 'External', 'Total', 'Grade', 'GP'].map((h) => (
                      <th key={h} className="px-4 py-2.5 text-left font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {semResults.map((r) => (
                    <tr key={r.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                      <td className="px-4 py-3 text-xs font-bold text-[var(--text-primary)]">{r.subject?.name || 'Subject'}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-muted)] font-mono">{r.subject?.code || ''}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-secondary)] font-mono">{r.subject?.credits ?? 3}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-secondary)] font-mono">{r.internal_marks}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-secondary)] font-mono">{r.external_marks}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-bold text-[var(--text-primary)] font-mono">{r.total}</span>
                        <span className="text-[10px] text-[var(--text-muted)] font-mono">/{r.max_total}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="mono-pill text-[10px]">
                          {r.grade}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-[var(--text-primary)] font-mono">{r.grade_point}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3.5 border-t border-[var(--border-subtle)] flex justify-between items-center bg-[var(--bg-card-muted)]">
              <span className="text-xs text-[var(--text-secondary)]">SGPA</span>
              <span className="text-xs font-bold text-[var(--text-primary)] font-mono">{sgpa} / 10.0</span>
            </div>
          </div>

          {/* Performance chart */}
          <div className="bento-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--text-primary)]" />
              <span className="text-xs font-bold text-[var(--text-primary)]">Marks Distribution</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} domain={[0, 100]} />
                <Tooltip formatter={(v) => `${v} marks`} />
                <Bar dataKey="total" fill="currentColor" className="text-[var(--text-primary)]" radius={[4, 4, 0, 0]} name="Scored" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* SGPA trend */}
          <div className="bento-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--text-primary)]" />
              <span className="text-xs font-bold text-[var(--text-primary)]">SGPA Trend</span>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={sgpaHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="sem" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} domain={[0, 10]} />
                <Tooltip formatter={(v) => v} />
                <Bar dataKey="sgpa" fill="currentColor" className="text-[var(--text-primary)]" radius={[4, 4, 0, 0]} name="SGPA" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  )
}
