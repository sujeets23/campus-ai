import { useState, useEffect } from 'react'
import {
  Building2, Library, BookOpen, Calendar, Users,
  Plus, Trash2, Edit2, CheckCircle2, ArrowRight
} from 'lucide-react'
import { academicService } from '@/services/academicService'
import { facultyService } from '@/services/facultyService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import type {
  Department, Course, Semester, Section, AcademicYear, Subject,
  FacultySubjectAssignment, Faculty
} from '@/types'

export function AdminAcademics() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('departments')
  const [isLoading, setIsLoading] = useState(true)

  // Data states
  const [departments, setDepartments] = useState<Department[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [semesters, setSemesters] = useState<Semester[]>([])
  const [sections, setSections] = useState<Section[]>([])
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [facultyAssignments, setFacultyAssignments] = useState<FacultySubjectAssignment[]>([])
  const [facultyList, setFacultyList] = useState<Faculty[]>([])

  // Modal states
  const [modalType, setModalType] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: string; name: string } | null>(null)

  // Form states
  const [deptForm, setDeptForm] = useState({ name: '', code: '', description: '', hod_id: '' })
  const [courseForm, setCourseForm] = useState({ name: '', code: '', department_id: '', duration: '4 Years', description: '' })
  const [sectionForm, setSectionForm] = useState({ name: 'A', course_id: '', semester_id: '', department_id: '', academic_year: '2024-2025' })
  const [subjectForm, setSubjectForm] = useState({ name: '', code: '', department_id: '', course_id: '', semester: 1, credits: 4, subject_type: 'theory' as any })
  const [assignForm, setAssignForm] = useState({ faculty_id: '', subject_id: '', section_id: '', academic_year: '2024-2025' })

  const loadAll = async () => {
    setIsLoading(true)
    try {
      const [d, c, sem, sec, ay, sub, fa, fac] = await Promise.all([
        academicService.getDepartments(),
        academicService.getCourses(),
        academicService.getSemesters(),
        academicService.getSections(),
        academicService.getAcademicYears(),
        academicService.getSubjects(),
        academicService.getFacultyAssignments(),
        facultyService.getAllFaculty(),
      ])
      setDepartments(d)
      setCourses(c)
      setSemesters(sem)
      setSections(sec)
      setAcademicYears(ay)
      setSubjects(sub)
      setFacultyAssignments(fa)
      setFacultyList(fac)
    } catch {
      toast.error('Failed to load academic entities')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  // HANDLERS
  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await academicService.createDepartment(deptForm)
      toast.success('Department Created', `${deptForm.name} added successfully.`)
      setModalType(null)
      setDeptForm({ name: '', code: '', description: '', hod_id: '' })
      await loadAll()
    } catch (err: any) {
      toast.error('Failed to create department', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await academicService.createCourse(courseForm)
      toast.success('Course Created', `${courseForm.name} added successfully.`)
      setModalType(null)
      setCourseForm({ name: '', code: '', department_id: '', duration: '4 Years', description: '' })
      await loadAll()
    } catch (err: any) {
      toast.error('Failed to create course', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await academicService.createSection(sectionForm)
      toast.success('Section Created', `Section ${sectionForm.name} created.`)
      setModalType(null)
      await loadAll()
    } catch (err: any) {
      toast.error('Failed to create section', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await academicService.createSubject(subjectForm)
      toast.success('Subject Created', `${subjectForm.name} created.`)
      setModalType(null)
      setSubjectForm({ name: '', code: '', department_id: '', course_id: '', semester: 1, credits: 4, subject_type: 'theory' })
      await loadAll()
    } catch (err: any) {
      toast.error('Failed to create subject', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAssignFaculty = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await academicService.assignFacultyToClass(assignForm)
      toast.success('Faculty Assigned', 'Class assignment successfully registered.')
      setModalType(null)
      await loadAll()
    } catch (err: any) {
      toast.error('Failed to assign faculty', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsSubmitting(true)
    try {
      if (deleteTarget.type === 'dept') await academicService.deleteDepartment(deleteTarget.id)
      if (deleteTarget.type === 'course') await academicService.deleteCourse(deleteTarget.id)
      if (deleteTarget.type === 'subject') await academicService.deleteSubject(deleteTarget.id)
      if (deleteTarget.type === 'assignment') await academicService.removeFacultyAssignment(deleteTarget.id)

      toast.success('Deleted', `${deleteTarget.name} removed successfully.`)
      setDeleteTarget(null)
      await loadAll()
    } catch (err: any) {
      toast.error('Delete failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const tabs = [
    { id: 'departments', label: 'Departments', icon: Building2, count: departments.length },
    { id: 'courses', label: 'Courses', icon: Library, count: courses.length },
    { id: 'subjects', label: 'Subjects', icon: BookOpen, count: subjects.length },
    { id: 'sections', label: 'Sections', icon: Users, count: sections.length },
    { id: 'years', label: 'Academic Years', icon: Calendar, count: academicYears.length },
    { id: 'faculty_assignments', label: 'Faculty Assignments', icon: Users, count: facultyAssignments.length },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Academic Structure & Faculty Assignments
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Configure institutional hierarchy: Departments → Courses → Semesters → Sections → Subjects → Faculty.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === 'departments' && (
            <Button size="sm" onClick={() => setModalType('dept')} leftIcon={<Plus className="w-3.5 h-3.5" />}>
              Add Department
            </Button>
          )}
          {activeTab === 'courses' && (
            <Button size="sm" onClick={() => setModalType('course')} leftIcon={<Plus className="w-3.5 h-3.5" />}>
              Add Course
            </Button>
          )}
          {activeTab === 'subjects' && (
            <Button size="sm" onClick={() => setModalType('subject')} leftIcon={<Plus className="w-3.5 h-3.5" />}>
              Add Subject
            </Button>
          )}
          {activeTab === 'sections' && (
            <Button size="sm" onClick={() => setModalType('section')} leftIcon={<Plus className="w-3.5 h-3.5" />}>
              Add Section
            </Button>
          )}
          {activeTab === 'faculty_assignments' && (
            <Button size="sm" onClick={() => setModalType('assign')} leftIcon={<Plus className="w-3.5 h-3.5" />}>
              Assign Faculty to Class
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* DEPARTMENTS TAB */}
      {activeTab === 'departments' && (
        <DataTable
          columns={[
            { key: 'code', header: 'Code', render: (r) => <span className="mono-pill font-bold">{r.code}</span> },
            { key: 'name', header: 'Department Name', sortable: true, render: (r) => <span className="font-bold text-[var(--text-primary)]">{r.name}</span> },
            { key: 'hod_id', header: 'Head of Dept (HOD)', render: (r) => <span className="text-xs">{r.hod_id || 'Not Assigned'}</span> },
            { key: 'description', header: 'Description', render: (r) => <span className="text-xs text-[var(--text-secondary)]">{r.description || '—'}</span> },
            {
              key: 'actions',
              header: 'Actions',
              className: 'text-right',
              render: (r) => (
                <button
                  onClick={() => setDeleteTarget({ type: 'dept', id: r.id, name: r.name })}
                  className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              ),
            },
          ]}
          data={departments}
          searchKey="name"
          searchPlaceholder="Search departments..."
          isLoading={isLoading}
        />
      )}

      {/* COURSES TAB */}
      {activeTab === 'courses' && (
        <DataTable
          columns={[
            { key: 'code', header: 'Course Code', render: (r) => <span className="mono-pill font-bold">{r.code}</span> },
            { key: 'name', header: 'Degree Program / Course', sortable: true, render: (r) => <span className="font-bold text-[var(--text-primary)]">{r.name}</span> },
            { key: 'duration', header: 'Duration', render: (r) => <span className="text-xs">{r.duration || '4 Years'}</span> },
            {
              key: 'actions',
              header: 'Actions',
              className: 'text-right',
              render: (r) => (
                <button
                  onClick={() => setDeleteTarget({ type: 'course', id: r.id, name: r.name })}
                  className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              ),
            },
          ]}
          data={courses}
          searchKey="name"
          searchPlaceholder="Search courses..."
          isLoading={isLoading}
        />
      )}

      {/* SUBJECTS TAB */}
      {activeTab === 'subjects' && (
        <DataTable
          columns={[
            { key: 'code', header: 'Subject Code', render: (r) => <span className="mono-pill font-bold">{r.code}</span> },
            { key: 'name', header: 'Subject Name', sortable: true, render: (r) => <span className="font-bold text-[var(--text-primary)]">{r.name}</span> },
            { key: 'credits', header: 'Credits', render: (r) => <span className="font-mono text-xs">{r.credits} Credits</span> },
            { key: 'subject_type', header: 'Type', render: (r) => <span className="mono-pill text-[10px] uppercase">{r.subject_type}</span> },
            {
              key: 'actions',
              header: 'Actions',
              className: 'text-right',
              render: (r) => (
                <button
                  onClick={() => setDeleteTarget({ type: 'subject', id: r.id, name: r.name })}
                  className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              ),
            },
          ]}
          data={subjects}
          searchKey="name"
          searchPlaceholder="Search subjects..."
          isLoading={isLoading}
        />
      )}

      {/* SECTIONS TAB */}
      {activeTab === 'sections' && (
        <DataTable
          columns={[
            { key: 'name', header: 'Section', render: (r) => <span className="mono-pill font-bold">Sec {r.name}</span> },
            { key: 'academic_year', header: 'Academic Year', render: (r) => <span className="font-mono text-xs">{r.academic_year}</span> },
            { key: 'department', header: 'Department', render: (r) => <span>{r.department?.name || 'Computer Science'}</span> },
            { key: 'course', header: 'Course', render: (r) => <span>{r.course?.name || 'B.Tech CSE'}</span> },
          ]}
          data={sections}
          searchKey="name"
          searchPlaceholder="Search sections..."
          isLoading={isLoading}
        />
      )}

      {/* ACADEMIC YEARS TAB */}
      {activeTab === 'years' && (
        <DataTable
          columns={[
            { key: 'year_name', header: 'Academic Year', render: (r) => <span className="font-bold text-xs font-mono">{r.year_name}</span> },
            { key: 'start_date', header: 'Start Date', render: (r) => <span className="font-mono text-[11px]">{r.start_date}</span> },
            { key: 'end_date', header: 'End Date', render: (r) => <span className="font-mono text-[11px]">{r.end_date}</span> },
            {
              key: 'is_current',
              header: 'Current Active Year',
              render: (r) =>
                r.is_current ? (
                  <Badge variant="solid">ACTIVE CURRENT</Badge>
                ) : (
                  <button
                    onClick={async () => {
                      await academicService.setAcademicYearCurrent(r.id)
                      toast.success('Active Year Changed', `${r.year_name} is now the active academic year.`)
                      await loadAll()
                    }}
                    className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline cursor-pointer"
                  >
                    Set as Current
                  </button>
                ),
            },
          ]}
          data={academicYears}
          isLoading={isLoading}
        />
      )}

      {/* FACULTY ASSIGNMENTS TAB */}
      {activeTab === 'faculty_assignments' && (
        <DataTable
          columns={[
            {
              key: 'faculty',
              header: 'Faculty Member',
              render: (r) => (
                <div>
                  <div className="font-bold text-[var(--text-primary)]">{r.faculty?.profile?.name || (r.faculty as any)?.full_name || 'Prof. Firdaus'}</div>
                  <div className="text-[10px] text-[var(--text-muted)] font-mono">{r.faculty?.designation || 'Professor'}</div>
                </div>
              ),
            },
            {
              key: 'subject',
              header: 'Assigned Subject',
              render: (r) => (
                <div className="flex items-center gap-2">
                  <span className="mono-pill text-[10px]">{r.subject?.code || 'CS601'}</span>
                  <span className="font-medium">{r.subject?.name || 'Distributed Systems'}</span>
                </div>
              ),
            },
            {
              key: 'section',
              header: 'Section & Year',
              render: (r) => (
                <span className="font-mono text-xs">
                  Section {r.section?.name || 'A'} · {r.academic_year || '2024-2025'}
                </span>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              className: 'text-right',
              render: (r) => (
                <button
                  onClick={() => setDeleteTarget({ type: 'assignment', id: r.id, name: 'Faculty Assignment' })}
                  className="p-1.5 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              ),
            },
          ]}
          data={facultyAssignments}
          isLoading={isLoading}
        />
      )}

      {/* MODALS */}
      {/* 1. Add Department */}
      <Modal isOpen={modalType === 'dept'} onClose={() => setModalType(null)} title="Create Department">
        <form onSubmit={handleCreateDept} className="space-y-4">
          <Input label="Department Name" required placeholder="Computer Science & Engineering" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} />
          <Input label="Department Code" required placeholder="CSE" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} />
          <Input label="Head of Department (HOD)" placeholder="Dr. Jane Doe" value={deptForm.hod_id} onChange={(e) => setDeptForm({ ...deptForm, hod_id: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>Create Department</Button>
          </div>
        </form>
      </Modal>

      {/* 2. Add Course */}
      <Modal isOpen={modalType === 'course'} onClose={() => setModalType(null)} title="Create Degree Program / Course">
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <Input label="Course Name" required placeholder="B.Tech Computer Science" value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} />
          <Input label="Course Code" required placeholder="BTECH-CSE" value={courseForm.code} onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })} />
          <Select label="Department" required value={courseForm.department_id} onChange={(e) => setCourseForm({ ...courseForm, department_id: e.target.value })}>
            <option value="">Select Dept</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>Create Course</Button>
          </div>
        </form>
      </Modal>

      {/* 3. Add Subject */}
      <Modal isOpen={modalType === 'subject'} onClose={() => setModalType(null)} title="Create Subject">
        <form onSubmit={handleCreateSubject} className="space-y-4">
          <Input label="Subject Name" required placeholder="Distributed Systems" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Subject Code" required placeholder="CS601" value={subjectForm.code} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })} />
            <Input label="Credits" type="number" required value={subjectForm.credits} onChange={(e) => setSubjectForm({ ...subjectForm, credits: parseInt(e.target.value) || 3 })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Department" required value={subjectForm.department_id} onChange={(e) => setSubjectForm({ ...subjectForm, department_id: e.target.value })}>
              <option value="">Select Dept</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
            <Select label="Subject Type" value={subjectForm.subject_type} onChange={(e) => setSubjectForm({ ...subjectForm, subject_type: e.target.value as any })}>
              <option value="theory">Theory</option>
              <option value="lab">Lab / Practical</option>
              <option value="elective">Elective</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>Create Subject</Button>
          </div>
        </form>
      </Modal>

      {/* 4. Add Section */}
      <Modal isOpen={modalType === 'section'} onClose={() => setModalType(null)} title="Create Section">
        <form onSubmit={handleCreateSection} className="space-y-4">
          <Input label="Section Name" required placeholder="A" value={sectionForm.name} onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })} />
          <Select label="Department" required value={sectionForm.department_id} onChange={(e) => setSectionForm({ ...sectionForm, department_id: e.target.value })}>
            <option value="">Select Dept</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <Select label="Course" required value={sectionForm.course_id} onChange={(e) => setSectionForm({ ...sectionForm, course_id: e.target.value })}>
            <option value="">Select Course</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>Create Section</Button>
          </div>
        </form>
      </Modal>

      {/* 5. Assign Faculty */}
      <Modal isOpen={modalType === 'assign'} onClose={() => setModalType(null)} title="Assign Faculty to Class & Subject">
        <form onSubmit={handleAssignFaculty} className="space-y-4">
          <Select label="Faculty Member" required value={assignForm.faculty_id} onChange={(e) => setAssignForm({ ...assignForm, faculty_id: e.target.value })}>
            <option value="">Select Faculty</option>
            {facultyList.map((f) => <option key={f.id} value={f.id}>{f.profile?.name || f.employee_id} ({f.designation})</option>)}
          </Select>
          <Select label="Subject" required value={assignForm.subject_id} onChange={(e) => setAssignForm({ ...assignForm, subject_id: e.target.value })}>
            <option value="">Select Subject</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
          </Select>
          <Select label="Section" required value={assignForm.section_id} onChange={(e) => setAssignForm({ ...assignForm, section_id: e.target.value })}>
            <option value="">Select Section</option>
            {sections.map((sec) => <option key={sec.id} value={sec.id}>Section {sec.name} ({sec.academic_year})</option>)}
          </Select>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>Register Assignment</Button>
          </div>
        </form>
      </Modal>

      {/* DELETE DIALOG */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Confirm Removal"
        message={`Are you sure you want to delete ${deleteTarget?.name}?`}
        isLoading={isSubmitting}
      />
    </div>
  )
}
