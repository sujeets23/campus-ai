import { useState } from 'react'
import { Building2, Plus, Users, BookOpen, X, CheckCircle2 } from 'lucide-react'
import { MOCK_DEPARTMENTS } from '@/lib/mockData'
import type { Department } from '@/types'

export function DepartmentManagement() {
  const [departments, setDepartments] = useState<Department[]>(MOCK_DEPARTMENTS)
  const [showModal, setShowModal] = useState(false)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !code) return

    const newDept: Department = {
      id: `dept-${Date.now()}`,
      name,
      code,
      description
    }

    setDepartments([...departments, newDept])
    setShowModal(false)
    setName('')
    setCode('')
    setDescription('')
    setSuccessMsg(`Department of ${name} (${code}) added successfully!`)
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Academic Departments</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Manage institutional departments, faculty allocation, student intake, and head of departments</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="mono-btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add Department
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {successMsg}
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept) => (
          <div key={dept.id} className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-xs font-mono">
                  {dept.code}
                </span>
                <span className="mono-pill text-xs">
                  Active Wing
                </span>
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{dept.name}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{dept.description || 'Core engineering and academic department.'}</p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Programs: <strong className="text-[var(--text-primary)] font-mono">2 UG / 1 PG</strong></span>
              <span>Annual Intake: <strong className="text-[var(--text-primary)] font-mono">120/yr</strong></span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-card)] rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-[var(--border-strong)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">Add Academic Department</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDept} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Department Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Artificial Intelligence & Data Science"
                  className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Department Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. AI-DS"
                  className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl font-mono uppercase text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Description & Scope</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Focus areas, labs, and research facilities..."
                  className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                />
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
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
