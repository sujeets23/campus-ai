import { useState } from 'react'
import { Users, Search, Filter, Download, FileText, CheckCircle2 } from 'lucide-react'
import { MOCK_STUDENTS } from '@/lib/mockData'

export function StudentsDirectory() {
  const [search, setSearch] = useState('')
  const [minCgpaFilter, setMinCgpaFilter] = useState('7.0')

  const filtered = MOCK_STUDENTS.filter(s => {
    const matchSearch = s.profile.name.toLowerCase().includes(search.toLowerCase()) || s.roll_no.toLowerCase().includes(search.toLowerCase())
    const matchCgpa = s.cgpa >= parseFloat(minCgpaFilter)
    return matchSearch && matchCgpa
  })

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Placement Candidate Directory</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Filter graduating students by CGPA, branch criteria, and download formatted resume books</p>
        </div>

        <button
          onClick={() => alert('Resume Book downloaded as ZIP!')}
          className="mono-btn-primary"
        >
          <Download className="w-4 h-4" />
          Export Candidate Resumes (.ZIP)
        </button>
      </div>

      {/* Filters */}
      <div className="bento-card p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search candidate name or roll no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-xl focus:outline-none focus:border-[var(--text-primary)] text-[var(--text-primary)]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-[var(--text-muted)] font-medium">Minimum CGPA:</span>
          <select
            value={minCgpaFilter}
            onChange={(e) => setMinCgpaFilter(e.target.value)}
            className="text-xs bg-[var(--bg-card-muted)] border border-[var(--border-strong)] rounded-xl px-3 py-2 focus:outline-none text-[var(--text-primary)]"
          >
            <option value="6.0">6.0 & above</option>
            <option value="7.0">7.0 & above</option>
            <option value="8.0">8.0 & above</option>
            <option value="8.5">8.5 & above</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bento-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-card-muted)] border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase text-[10px] font-mono">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">Candidate Profile</th>
                <th className="py-3.5 px-4 sm:px-6">Roll Number</th>
                <th className="py-3.5 px-4 sm:px-6">CGPA</th>
                <th className="py-3.5 px-4 sm:px-6">Department</th>
                <th className="py-3.5 px-4 sm:px-6">Placement Status</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Resume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((st) => (
                <tr key={st.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                  <td className="py-3.5 px-4 sm:px-6">
                    <span className="font-bold text-[var(--text-primary)] block">{st.profile.name}</span>
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">{st.profile.email}</span>
                  </td>
                  <td className="py-3.5 px-4 sm:px-6 font-mono font-bold text-[var(--text-primary)]">{st.roll_no}</td>
                  <td className="py-3.5 px-4 sm:px-6 font-bold font-mono text-[var(--text-primary)]">{st.cgpa}</td>
                  <td className="py-3.5 px-4 sm:px-6 text-[var(--text-secondary)]">Computer Science (CSE)</td>
                  <td className="py-3.5 px-4 sm:px-6">
                    <span className="mono-pill text-[10px]">
                      Eligible
                    </span>
                  </td>
                  <td className="py-3.5 px-4 sm:px-6 text-right">
                    <button
                      onClick={() => alert(`Opening resume for ${st.profile.name}`)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] hover:underline cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" /> View PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
