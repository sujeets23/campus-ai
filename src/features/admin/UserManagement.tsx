import { useState, useEffect } from 'react'
import {
  Users, Plus, Upload, Download, Trash2, Edit2, Shield,
  GraduationCap, BookOpen, Briefcase, RefreshCw, CheckCircle2,
  Save, AlertTriangle, Check
} from 'lucide-react'
import { adminService } from '@/services/adminService'
import { academicService } from '@/services/academicService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import type { Profile, UserRole, Department, Course } from '@/types'

export function UserManagement() {
  const toast = useToast()
  const [users, setUsers] = useState<Profile[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(true)

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Profile | null>(null)
  const [addConfirmTarget, setAddConfirmTarget] = useState<any | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Create Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'student' as UserRole,
    phone: '',
    roll_no: '',
    department_id: '',
    course_id: '',
    designation: 'Assistant Professor',
  })

  // Edit Form State
  const [editTarget, setEditTarget] = useState<Profile | null>(null)
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    role: 'student' as UserRole,
  })

  const [csvText, setCsvText] = useState('')

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [u, d, c] = await Promise.all([
        adminService.getAllUsers(roleFilter as any),
        academicService.getDepartments(),
        academicService.getCourses(),
      ])
      setUsers(u)
      setDepartments(d)
      setCourses(c)
    } catch {
      toast.error('Failed to load user roster')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [roleFilter])

  // Step 1: Open Add User Confirmation
  const handleInitiateCreateUser = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email) {
      toast.error('Name and Email are required')
      return
    }
    setAddConfirmTarget(formData)
  }

  // Step 2: Confirm and Actually Create User
  const handleConfirmCreateUser = async () => {
    if (!addConfirmTarget) return

    setIsSubmitting(true)
    try {
      await adminService.createUser(addConfirmTarget)
      toast.success(
        'User Enrolled',
        `${addConfirmTarget.name} has been permanently enrolled as a ${addConfirmTarget.role}.`
      )
      setAddConfirmTarget(null)
      setCreateModalOpen(false)
      setFormData({
        name: '',
        email: '',
        role: 'student',
        phone: '',
        roll_no: '',
        department_id: '',
        course_id: '',
        designation: 'Assistant Professor',
      })
      await loadData()
    } catch (err: any) {
      toast.error('Error creating user', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Open Edit User Modal
  const handleOpenEdit = (user: Profile) => {
    setEditTarget(user)
    setEditForm({
      name: user.name,
      phone: user.phone || '',
      role: user.role,
    })
    setEditModalOpen(true)
  }

  // Save Changes to User
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editTarget) return

    setIsSubmitting(true)
    try {
      await adminService.updateUser(editTarget.id, editForm)
      toast.success('Changes Saved', `User account for ${editForm.name} updated successfully.`)
      setEditModalOpen(false)
      setEditTarget(null)
      await loadData()
    } catch (err: any) {
      toast.error('Failed to update user', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Delete User after confirmation
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return

    setIsSubmitting(true)
    try {
      await adminService.deleteUser(deleteTarget.id)
      toast.success('User Removed', `Account for ${deleteTarget.name} deleted.`)
      setDeleteTarget(null)
      await loadData()
    } catch (err: any) {
      toast.error('Delete failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleImportCSV = async () => {
    if (!csvText.trim()) {
      toast.error('CSV data cannot be empty')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await adminService.importStudentsFromCSV(csvText)
      if (res.imported > 0) {
        toast.success('Import Successful', `Enrolled ${res.imported} students successfully.`)
        setImportModalOpen(false)
        setCsvText('')
        await loadData()
      } else {
        toast.error('Import Failed', res.errors.join('; '))
      }
    } catch (err: any) {
      toast.error('Import Error', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const roleTabs = [
    { id: 'all', label: 'All Users', count: users.length },
    { id: 'student', label: 'Students', icon: GraduationCap },
    { id: 'faculty', label: 'Faculty', icon: BookOpen },
    { id: 'placement_officer', label: 'Placement Officers', icon: Briefcase },
    { id: 'admin', label: 'Super Admins', icon: Shield },
  ]

  const columns: Column<Profile>[] = [
    {
      key: 'name',
      header: 'Full Name & Email',
      sortable: true,
      render: (r) => (
        <div>
          <div className="font-bold text-[var(--text-primary)]">{r.name}</div>
          <div className="text-[10px] text-[var(--text-muted)] font-mono">{r.email}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Authority Role',
      sortable: true,
      render: (r) => {
        const variantMap: Record<UserRole, any> = {
          student: 'outline',
          faculty: 'solid',
          placement_officer: 'pill',
          admin: 'dot',
        }
        return <Badge variant={variantMap[r.role]}>{r.role.toUpperCase().replace('_', ' ')}</Badge>
      },
    },
    {
      key: 'phone',
      header: 'Contact Phone',
      render: (r) => <span className="font-mono text-xs">{r.phone || '—'}</span>,
    },
    {
      key: 'created_at',
      header: 'Enrolled On',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {new Date(r.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleOpenEdit(r)}
            title="Edit User"
            leftIcon={<Edit2 className="w-3.5 h-3.5" />}
          >
            Edit
          </Button>
          <button
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
            title="Delete User"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      {/* Header with Title and Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Institutional User Directory
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Create, modify, audit, and manage role-based credentials across all campus personas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => adminService.exportUsersToCSV(users)}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export CSV
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setImportModalOpen(true)}
            leftIcon={<Upload className="w-3.5 h-3.5" />}
          >
            Import Students CSV
          </Button>
          <Button size="sm" onClick={() => setCreateModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
            Add New User
          </Button>
        </div>
      </div>

      {/* Role Filter Tabs */}
      <Tabs tabs={roleTabs} activeTab={roleFilter} onChange={setRoleFilter} />

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={users}
        searchKey="name"
        searchPlaceholder="Search by name or email..."
        isLoading={isLoading}
      />

      {/* ADD USER MODAL */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Add Institutional User"
        subtitle="Provision account for student, faculty, placement officer, or admin"
        maxWidth="lg"
      >
        <form onSubmit={handleInitiateCreateUser} className="space-y-4 text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Full Name"
              required
              placeholder="e.g. Sujeet Kumar"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="e.g. user@campusai.demo"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Institutional Role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
            >
              <option value="student">Student</option>
              <option value="faculty">Faculty Member</option>
              <option value="placement_officer">Placement Officer</option>
              <option value="admin">Super Admin</option>
            </Select>

            <Input
              label="Contact Phone (Optional)"
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          {/* Student-specific fields */}
          {formData.role === 'student' && (
            <div className="p-3.5 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] space-y-3">
              <span className="text-[10px] uppercase font-mono text-[var(--text-muted)] block">Student Enrollment Details</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Roll / Matric Number"
                  placeholder="CS2022005"
                  value={formData.roll_no}
                  onChange={(e) => setFormData({ ...formData, roll_no: e.target.value })}
                />
                <Select
                  label="Department"
                  value={formData.department_id}
                  onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                >
                  <option value="">Select Dept</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code}: {d.name}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Degree Course"
                  value={formData.course_id}
                  onChange={(e) => setFormData({ ...formData, course_id: e.target.value })}
                >
                  <option value="">Select Course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          )}

          {/* Faculty-specific fields */}
          {formData.role === 'faculty' && (
            <div className="p-3.5 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] space-y-3">
              <span className="text-[10px] uppercase font-mono text-[var(--text-muted)] block">Faculty Academic Appointment</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Designation Rank"
                  placeholder="Assistant Professor / Professor"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                />
                <Select
                  label="Academic Department"
                  value={formData.department_id}
                  onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                >
                  <option value="">Select Dept</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code}: {d.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Continue to Confirm
            </Button>
          </div>
        </form>
      </Modal>

      {/* CONFIRM ADD USER DIALOG */}
      <ConfirmDialog
        isOpen={!!addConfirmTarget}
        onClose={() => setAddConfirmTarget(null)}
        onConfirm={handleConfirmCreateUser}
        title={`Confirm Add ${addConfirmTarget?.role === 'student' ? 'Student' : addConfirmTarget?.role === 'faculty' ? 'Faculty Member' : 'User'}`}
        message={`Are you sure you want to add ${addConfirmTarget?.name} (${addConfirmTarget?.email}) to the campus system?`}
        confirmText={`Confirm Add ${addConfirmTarget?.role === 'student' ? 'Student' : addConfirmTarget?.role === 'faculty' ? 'Faculty' : 'User'}`}
        cancelText="Cancel"
        isLoading={isSubmitting}
      />

      {/* EDIT USER MODAL WITH CLEAR SAVE CHANGES BUTTON */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`Edit User: ${editTarget?.name}`}
        subtitle={`Account ID: ${editTarget?.id} · ${editTarget?.email}`}
        maxWidth="md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 text-left">
          <Input
            label="Full Name"
            required
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
          />

          <Input
            label="Phone Number"
            value={editForm.phone}
            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
          />

          <Select
            label="Role Authority"
            value={editForm.role}
            onChange={(e) => setEditForm({ ...editForm, role: e.target.value as UserRole })}
          >
            <option value="student">Student</option>
            <option value="faculty">Faculty Member</option>
            <option value="placement_officer">Placement Officer</option>
            <option value="admin">Super Admin</option>
          </Select>

          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setEditModalOpen(false)}>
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
        title="Delete User Record"
        message={`Are you sure you want to delete ${deleteTarget?.name} (${deleteTarget?.email})? This action cannot be reversed.`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        isLoading={isSubmitting}
      />

      {/* CSV IMPORT MODAL */}
      <Modal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Bulk Student CSV Import"
        subtitle="Import multiple students with CSV header: name, email, roll_no"
        maxWidth="lg"
      >
        <div className="space-y-4 text-left">
          <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] font-mono text-[11px] space-y-1">
            <span className="font-bold text-[var(--text-primary)]">Expected CSV Format:</span>
            <p className="text-[var(--text-muted)]">name,email,roll_no</p>
            <p className="text-[var(--text-muted)]">Aarav Sharma,aarav@campusai.demo,CS2022010</p>
            <p className="text-[var(--text-muted)]">Pooja Patel,pooja@campusai.demo,CS2022011</p>
          </div>

          <textarea
            rows={6}
            placeholder="Paste CSV rows here..."
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full p-3 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setImportModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleImportCSV} isLoading={isSubmitting}>
              Import CSV Roster
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
