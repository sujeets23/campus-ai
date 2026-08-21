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
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Placement Candidate Directory</h1>
          <p className="text-xs text-slate-500 mt-1">Filter graduating students by CGPA, branch criteria, and download formatted resume books</p>
        </div>

        <button
          onClick={() => alert('Resume Book downloaded as ZIP!')}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all"
        >
          <Download className="w-4 h-4" />
          Export Resume Book (.ZIP)
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search candidate name or roll no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-500 font-medium">Minimum CGPA:</span>
          <select
            value={minCgpaFilter}
            onChange={(e) => setMinCgpaFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none"
          >
            <option value="6.0">6.0 & above</option>
            <option value="7.0">7.0 & above</option>
            <option value="8.0">8.0 & above</option>
            <option value="8.5">8.5 & above</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Roll Number</th>
                <th className="py-3.5 px-4">CGPA</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Placement Status</th>
                <th className="py-3.5 px-4 text-right">Resume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-900 block">{st.profile.name}</span>
                    <span className="text-[10px] text-slate-400">{st.profile.email}</span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{st.roll_no}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{st.cgpa}</td>
                  <td className="py-3.5 px-4 text-slate-600">Computer Science (CSE)</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      Eligible
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => alert(`Opening resume for ${st.profile.name}`)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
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
