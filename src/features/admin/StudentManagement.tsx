import { useState, useEffect } from 'react'
import {
  GraduationCap, Plus, Search, Filter, Trash2, Edit2,
  X, CheckCircle2, Save, AlertTriangle, Check
} from 'lucide-react'
import { adminService } from '@/services/adminService'
import { academicService } from '@/services/academicService'
import { MOCK_STUDENTS } from '@/lib/mockData'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import type { Student } from '@/types'

export function StudentManagement() {
  const toast = useToast()
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS)
  const [search, setSearch] = useState('')

  // Modals & Confirmation States
  const [showAddModal, setShowAddModal] = useState(false)
  const [addConfirmTarget, setAddConfirmTarget] = useState<any | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null)
  const [editTarget, setEditTarget] = useState<Student | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    email: '',
    section: 'A',
    cgpa: '8.50',
    semester: '6',
    department: 'Computer Science',
  })

  // Edit Form State
  const [editForm, setEditForm] = useState({
    name: '',
    rollNo: '',
    email: '',
    section: 'A',
    cgpa: '8.50',
    semester: '6',
  })

  const filtered = students.filter(
    (s) =>
      s.profile?.name.toLowerCase().includes(search.toLowerCase()) ||
      s.roll_no.toLowerCase().includes(search.toLowerCase()) ||
      (s.profile?.email && s.profile.email.toLowerCase().includes(search.toLowerCase()))
  )

  const handleInitiateAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.rollNo || !formData.email) {
      toast.error('Name, Roll Number, and Email are required')
      return
    }
    setAddConfirmTarget(formData)
  }

  const handleConfirmAddStudent = async () => {
    if (!addConfirmTarget) return

    setIsSubmitting(true)
    try {
      const newStudent: Student = {
        id: `student-${Date.now()}`,
        profile_id: `profile-${Date.now()}`,
        roll_no: addConfirmTarget.rollNo,
        department_id: 'dept-cs',
        course_id: 'course-btech-cse',
        current_semester: parseInt(addConfirmTarget.semester) || 6,
        section: addConfirmTarget.section,
        cgpa: parseFloat(addConfirmTarget.cgpa) || 8.0,
        admission_year: 2022,
        profile: {
          id: `profile-${Date.now()}`,
          email: addConfirmTarget.email,
          name: addConfirmTarget.name,
          role: 'student',
          created_at: new Date().toISOString(),
        },
      }

      setStudents([newStudent, ...students])
      toast.success('Student Enrolled', `${addConfirmTarget.name} (${addConfirmTarget.rollNo}) has been added.`)
      setAddConfirmTarget(null)
      setShowAddModal(false)
      setFormData({
        name: '',
        rollNo: '',
        email: '',
        section: 'A',
        cgpa: '8.50',
        semester: '6',
        department: 'Computer Science',
      })
    } catch (err: any) {
      toast.error('Failed to add student', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenEdit = (student: Student) => {
    setEditTarget(student)
    setEditForm({
      name: student.profile?.name || '',
      rollNo: student.roll_no,
      email: student.profile?.email || '',
      section: student.section,
      cgpa: student.cgpa?.toString() || '8.50',
      semester: student.current_semester?.toString() || '6',
    })
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editTarget) return

    setIsSubmitting(true)
    try {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === editTarget.id
            ? {
                ...s,
                roll_no: editForm.rollNo,
                section: editForm.section,
                cgpa: parseFloat(editForm.cgpa) || s.cgpa,
                current_semester: parseInt(editForm.semester) || s.current_semester,
                profile: {
                  ...s.profile,
                  name: editForm.name,
                  email: editForm.email,
                },
              }
            : s
        )
      )
      toast.success('Changes Saved', `Updated student record for ${editForm.name}.`)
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
      setStudents((prev) => prev.filter((s) => s.id !== deleteTarget.id))
      toast.success('Student Deleted', `Removed ${deleteTarget.profile?.name} (${deleteTarget.roll_no}).`)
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
            Student Enrollment Roster
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Manage student registrations, academic standing, section allocations, and enrollment files.
          </p>
        </div>

        <Button onClick={() => setShowAddModal(true)} leftIcon={<Plus className="w-4 h-4" />}>
          Add Student
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search by student name, roll number, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] transition-colors shadow-sm"
        />
      </div>

      {/* Students Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((stu) => (
          <div
            key={stu.id}
            className="bento-card p-5 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-[10px] font-bold">{stu.roll_no}</span>
                <span className="mono-pill text-[10px] font-mono">Sec {stu.section}</span>
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">{stu.profile?.name}</h3>
              <p className="text-xs text-[var(--text-muted)] font-mono">{stu.profile?.email}</p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-mono">
                <span>CGPA: <strong>{stu.cgpa?.toFixed(2) || '8.50'}</strong></span>
                <span>·</span>
                <span>Sem {stu.current_semester}</span>
              </div>

              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" onClick={() => handleOpenEdit(stu)}>
                  Edit
                </Button>
                <button
                  onClick={() => setDeleteTarget(stu)}
                  className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                  title="Delete Student"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ADD STUDENT MODAL */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Student"
        subtitle="Enter enrollment credentials"
        maxWidth="lg"
      >
        <form onSubmit={handleInitiateAdd} className="space-y-4 text-left">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Full Name"
              required
              placeholder="e.g. Aarav Sharma"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label="Roll Number"
              required
              placeholder="e.g. CS2022009"
              value={formData.rollNo}
              onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Student Email"
              type="email"
              required
              placeholder="e.g. aarav.student@campusai.demo"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Select
              label="Section Allocation"
              value={formData.section}
              onChange={(e) => setFormData({ ...formData, section: e.target.value })}
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Starting CGPA"
              type="number"
              step="0.01"
              required
              value={formData.cgpa}
              onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
            />
            <Input
              label="Current Semester"
              type="number"
              required
              value={formData.semester}
              onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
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

      {/* CONFIRM ADD STUDENT DIALOG */}
      <ConfirmDialog
        isOpen={!!addConfirmTarget}
        onClose={() => setAddConfirmTarget(null)}
        onConfirm={handleConfirmAddStudent}
        title="Confirm Add Student"
        message={`Are you sure you want to add student ${addConfirmTarget?.name} (Roll No: ${addConfirmTarget?.rollNo}) to the campus system?`}
        confirmText="Confirm Add Student"
        cancelText="Cancel"
        isLoading={isSubmitting}
      />

      {/* EDIT STUDENT MODAL WITH CLEAR SAVE CHANGES BUTTON */}
      <Modal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        title={`Edit Student: ${editTarget?.profile?.name}`}
        subtitle={`Roll No: ${editTarget?.roll_no}`}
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
              label="Roll Number"
              required
              value={editForm.rollNo}
              onChange={(e) => setEditForm({ ...editForm, rollNo: e.target.value })}
            />
            <Select
              label="Section"
              value={editForm.section}
              onChange={(e) => setEditForm({ ...editForm, section: e.target.value })}
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="CGPA"
              type="number"
              step="0.01"
              required
              value={editForm.cgpa}
              onChange={(e) => setEditForm({ ...editForm, cgpa: e.target.value })}
            />
            <Input
              label="Semester"
              type="number"
              required
              value={editForm.semester}
              onChange={(e) => setEditForm({ ...editForm, semester: e.target.value })}
            />
          </div>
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
        title="Delete Student Record"
        message={`Are you sure you want to delete student ${deleteTarget?.profile?.name} (${deleteTarget?.roll_no})? This action cannot be reversed.`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        isLoading={isSubmitting}
      />
    </div>
  )
}
