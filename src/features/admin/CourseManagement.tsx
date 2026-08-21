import { useState } from 'react'
import { BookOpen, Plus, Search, Trash2, X, CheckCircle2 } from 'lucide-react'
import { MOCK_COURSES, MOCK_SUBJECTS, MOCK_DEPARTMENTS } from '@/lib/mockData'
import type { Subject } from '@/types'

export function CourseManagement() {
  const [subjects, setSubjects] = useState<Subject[]>(MOCK_SUBJECTS)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [credits, setCredits] = useState('4')
  const [semester, setSemester] = useState('6')
  const [subjectType, setSubjectType] = useState<'theory' | 'lab' | 'elective'>('theory')
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !code) return

    const newSub: Subject = {
      id: `sub-${Date.now()}`,
      name,
      code,
      department_id: 'dept-cs',
      course_id: 'course-btech-cse',
      semester: parseInt(semester) || 6,
      credits: parseInt(credits) || 4,
      subject_type: subjectType
    }

    setSubjects([...subjects, newSub])
    setShowModal(false)
    setName('')
    setCode('')
    setSuccessMsg(`Subject ${name} (${code}) added to course catalog!`)
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  const handleDelete = (id: string) => {
    setSubjects(prev => prev.filter(s => s.id !== id))
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Courses & Curriculum Catalog</h1>
          <p className="text-xs text-slate-500 mt-1">Configure degree curricula, subjects, laboratory modules, and credit schemes</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-rose-600/30"
        >
          <Plus className="w-4 h-4" />
          + Add Course/Subject
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((sub) => (
          <div key={sub.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between hover:shadow-md transition-all">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg">
                  {sub.code}
                </span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                  {sub.subject_type}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{sub.name}</h3>
              <p className="text-xs text-slate-500">Semester {sub.semester} • {sub.credits} Credits</p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Department: CSE</span>
              <button
                onClick={() => handleDelete(sub.id)}
                className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Add Course / Subject</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Distributed Cloud Computing"
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject Code</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. CS609"
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Credits</label>
                  <input
                    type="number"
                    required
                    value={credits}
                    onChange={(e) => setCredits(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Semester</label>
                  <input
                    type="number"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Course Type</label>
                  <select
                    value={subjectType}
                    onChange={(e) => setSubjectType(e.target.value as any)}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="theory">Theory</option>
                    <option value="lab">Laboratory</option>
                    <option value="elective">Elective</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-md shadow-rose-600/30"
                >
                  Add to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
