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
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Courses & Curriculum Catalog</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Configure degree curricula, subjects, laboratory modules, and credit schemes</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="mono-btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add Course / Subject
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {successMsg}
        </div>
      )}

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((sub) => (
          <div key={sub.id} className="bento-card p-5 space-y-3 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-xs font-mono">
                  {sub.code}
                </span>
                <span className="mono-pill text-[10px] uppercase">
                  {sub.subject_type}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">{sub.name}</h3>
              <p className="text-xs text-[var(--text-secondary)]">Semester {sub.semester} · {sub.credits} Academic Credits</p>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-[11px] text-[var(--text-muted)]">Department: Computer Science</span>
              <button
                onClick={() => handleDelete(sub.id)}
                className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-lg transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-card)] rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-[var(--border-strong)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">Add Course / Subject</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubject} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Subject Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Distributed Cloud Computing"
                  className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Subject Code</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. CS609"
                    className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl font-mono uppercase text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Credits</label>
                  <input
                    type="number"
                    required
                    value={credits}
                    onChange={(e) => setCredits(e.target.value)}
                    className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Semester</label>
                  <input
                    type="number"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Course Type</label>
                  <select
                    value={subjectType}
                    onChange={(e) => setSubjectType(e.target.value as any)}
                    className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                  >
                    <option value="theory">Theory</option>
                    <option value="lab">Laboratory</option>
                    <option value="elective">Elective</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="mono-btn-primary py-2.5 px-5 text-xs"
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
