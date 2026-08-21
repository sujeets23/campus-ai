import { useState } from 'react'
import { Users, Search, Filter, Mail, Phone, Award, CheckSquare } from 'lucide-react'
import { MOCK_STUDENTS } from '@/lib/mockData'

export function FacultyStudents() {
  const [search, setSearch] = useState('')
  const [selectedSection, setSelectedSection] = useState<string>('all')

  const students = MOCK_STUDENTS.filter(s => {
    const matchSec = selectedSection === 'all' || s.section === selectedSection
    const matchSearch = s.profile.name.toLowerCase().includes(search.toLowerCase()) || s.roll_no.toLowerCase().includes(search.toLowerCase())
    return matchSec && matchSearch
  })

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Enrolled Students Roster</h1>
          <p className="text-xs text-slate-500 mt-1">Student directory across your classes, sections, and laboratory batches</p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by student name or roll no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-400 font-medium">Section:</span>
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none"
          >
            <option value="all">All Sections</option>
            <option value="A">Section A</option>
            <option value="B">Section B</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Roll No</th>
                <th className="py-3.5 px-4">Section</th>
                <th className="py-3.5 px-4">CGPA</th>
                <th className="py-3.5 px-4">Attendance</th>
                <th className="py-3.5 px-4">Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">
                        {st.profile.name[0]}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 block">{st.profile.name}</span>
                        <span className="text-[10px] text-slate-400">{st.profile.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{st.roll_no}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-600">Section {st.section}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-800">{st.cgpa}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                      88%
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">{st.profile.phone ?? '+91 98765 43210'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
