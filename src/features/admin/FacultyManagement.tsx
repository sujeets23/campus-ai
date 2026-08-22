import { useState } from 'react'
import { School, Plus, Search, Trash2, Edit2, X, CheckCircle2, Save } from 'lucide-react'
import { MOCK_FACULTY, MOCK_DEPARTMENTS } from '@/lib/mockData'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import type { Faculty } from '@/types'

export function FacultyManagement() {
  const toast = useToast()
  const [facultyList, setFacultyList] = useState<Faculty[]>(MOCK_FACULTY)
  const [search, setSearch] = useState('')

  // Modals & Confirmation States
  const [showAddModal, setShowAddModal] = useState(false)
  const [addConfirmTarget, setAddConfirmTarget] = useState<any | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Faculty | null>(null)
  const [editTarget, setEditTarget] = useState<Faculty | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    email: '',
    departmentId: 'dept-cs',
    designation: 'Associate Professor',
    specialization: 'Computer Networks & AI',
  })

  // Edit Form State
  const [editForm, setEditForm] = useState({
    name: '',
    employeeId: '',
    email: '',
    designation: '',
    specialization: '',
  })

  const filtered = facultyList.filter(
    (f) =>
      f.profile?.name.toLowerCase().includes(search.toLowerCase()) ||
      f.employee_id.toLowerCase().includes(search.toLowerCase()) ||
      (f.profile?.email && f.profile.email.toLowerCase().includes(search.toLowerCase()))
  )

  const handleInitiateAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.employeeId || !formData.email) {
      toast.error('Name, Employee ID, and Email are required')
      return
    }
    setAddConfirmTarget(formData)
  }

  const handleConfirmAddFaculty = async () => {
    if (!addConfirmTarget) return

    setIsSubmitting(true)
    try {
      const newFaculty: Faculty = {
        id: `faculty-${Date.now()}`,
        profile_id: `profile-${Date.now()}`,
        employee_id: addConfirmTarget.employeeId,
        department_id: addConfirmTarget.departmentId,
        designation: addConfirmTarget.designation,
        specialization: addConfirmTarget.specialization,
        joining_date: new Date().toISOString().split('T')[0],
        department: MOCK_DEPARTMENTS.find((d) => d.id === addConfirmTarget.departmentId),
        profile: {
          id: `profile-${Date.now()}`,
          email: addConfirmTarget.email,
          name: addConfirmTarget.name,
          role: 'faculty',
          created_at: new Date().toISOString(),
        },
      }

      setFacultyList([newFaculty, ...facultyList])
      toast.success('Faculty Appointed', `${addConfirmTarget.name} (${addConfirmTarget.employeeId}) has been added.`)
      setAddConfirmTarget(null)
      setShowAddModal(false)
      setFormData({
        name: '',
        employeeId: '',
        email: '',
        departmentId: 'dept-cs',
        designation: 'Associate Professor',
        specialization: 'Computer Networks & AI',
      })
    } catch (err: any) {
      toast.error('Failed to add faculty member', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenEdit = (faculty: Faculty) => {
    setEditTarget(faculty)
    setEditForm({
      name: faculty.profile?.name || '',
      employeeId: faculty.employee_id,
      email: faculty.profile?.email || '',
      designation: faculty.designation,
      specialization: faculty.specialization || '',
    })
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editTarget) return

    setIsSubmitting(true)
    try {
      setFacultyList((prev) =>
        prev.map((f) =>
          f.id === editTarget.id
            ? {
                ...f,
                employee_id: editForm.employeeId,
                designation: editForm.designation,
                specialization: editForm.specialization,
                profile: {
                  ...f.profile,
                  name: editForm.name,
                  email: editForm.email,
                },
              }
            : f
        )
      )
      toast.success('Changes Saved', `Updated faculty record for ${editForm.name}.`)
      setEditTarget(null)
    } catch (err: any) {
      toast.error('Failed to save changes', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return

    setIsSubmitting(true)
    try {
      setFacultyList((prev) => prev.filter((f) => f.id !== deleteTarget.id))
      toast.success('Faculty Removed', `Removed ${deleteTarget.profile?.name} (${deleteTarget.employee_id}).`)
      setDeleteTarget(null)
    } catch (err: any) {
      toast.error('Delete failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Faculty & Instructional Roster
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Manage academic appointments, department allocations, designations, and research areas.
          </p>
        </div>

        <Button onClick={() => setShowAddModal(true)} leftIcon={<Plus className="w-4 h-4" />}>
          Add Faculty Member
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search by faculty name, employee ID, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] transition-colors shadow-sm"
        />
      </div>

      {/* Faculty Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((fac) => (
          <div
            key={fac.id}
            className="bento-card p-5 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-[10px] font-bold">{fac.employee_id}</span>
                <span className="mono-pill text-[10px] font-mono">{fac.department?.name || 'Computer Science'}</span>
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">{fac.profile?.name}</h3>
              <p className="text-xs text-[var(--text-secondary)]">{fac.designation}</p>
              <p className="text-[11px] text-[var(--text-muted)] font-mono">{fac.profile?.email}</p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="text-[10px] text-[var(--text-muted)] truncate max-w-[140px]">
                {fac.specialization || 'AI Research'}
              </span>

              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" onClick={() => handleOpenEdit(fac)}>
                  Edit
                </Button>
                <button
                  onClick={() => setDeleteTarget(fac)}
                  className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                  title="Delete Faculty"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ADD FACULTY MODAL */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Faculty Member"
        subtitle="Appoint instructional and research staff"
        maxWidth="lg"
      >
        <form onSubmit={handleInitiateAdd} className="space-y-4 text-left">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Full Name"
              required
              placeholder="e.g. Dr. Ramesh Gupta"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label="Employee ID"
              required
              placeholder="e.g. FAC-RAMESH"
              value={formData.employeeId}
              onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Institutional Email"
              type="email"
              required
              placeholder="e.g. ramesh.faculty@campusai.demo"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Select
              label="Department"
              value={formData.departmentId}
              onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            >
              {MOCK_DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Designation Rank"
              required
              placeholder="e.g. Associate Professor"
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
            />
            <Input
              label="Specialization Domain"
              required
              placeholder="e.g. Distributed Computing"
              value={formData.specialization}
              onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Continue to Confirm
            </Button>
          </div>
        </form>
      </Modal>

      {/* CONFIRM ADD FACULTY DIALOG */}
      <ConfirmDialog
        isOpen={!!addConfirmTarget}
        onClose={() => setAddConfirmTarget(null)}
        onConfirm={handleConfirmAddFaculty}
        title="Confirm Add Faculty Member"
        message={`Are you sure you want to add faculty member ${addConfirmTarget?.name} (Emp ID: ${addConfirmTarget?.employeeId}) to the institution?`}
        confirmText="Confirm Add Faculty"
        cancelText="Cancel"
        isLoading={isSubmitting}
      />

      {/* EDIT FACULTY MODAL WITH CLEAR SAVE CHANGES BUTTON */}
      <Modal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        title={`Edit Faculty: ${editTarget?.profile?.name}`}
        subtitle={`Emp ID: ${editTarget?.employee_id}`}
        maxWidth="md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 text-left">
          <Input
            label="Full Name"
            required
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Employee ID"
              required
              value={editForm.employeeId}
              onChange={(e) => setEditForm({ ...editForm, employeeId: e.target.value })}
            />
            <Input
              label="Designation"
              required
              value={editForm.designation}
              onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
            />
          </div>
          <Input
            label="Specialization"
            value={editForm.specialization}
            onChange={(e) => setEditForm({ ...editForm, specialization: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting} leftIcon={<Save className="w-3.5 h-3.5" />}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION DIALOG */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Faculty Member"
        message={`Are you sure you want to delete faculty member ${deleteTarget?.profile?.name} (${deleteTarget?.employee_id})? This action cannot be reversed.`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        isLoading={isSubmitting}
      />
    </div>
  )
}
