import { useState, useEffect } from 'react'
import {
  Building2,
  Library,
  BookOpen,
  Calendar,
  Users,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  Clock,
  MapPin,
  Sparkles,
  ShieldAlert,
} from 'lucide-react'
import { academicService } from '@/services/academicService'
import { facultyService } from '@/services/facultyService'
import { timetableService } from '@/services/timetableService'
import { departmentService } from '@/services/departmentService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import { formatTime } from '@/lib/utils'
import type {
  Department,
  Course,
  Semester,
  Section,
  AcademicYear,
  Subject,
  FacultySubjectAssignment,
  Faculty,
  TimetableEntry,
  DeletedItemRecord,
} from '@/types'

const DAYS = [
  { id: 1, label: 'Monday' },
  { id: 2, label: 'Tuesday' },
  { id: 3, label: 'Wednesday' },
  { id: 4, label: 'Thursday' },
  { id: 5, label: 'Friday' },
  { id: 6, label: 'Saturday' },
]

export function AdminAcademics() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('master_timetable')
  const [isLoading, setIsLoading] = useState(true)

  // Academic entities
  const [departments, setDepartments] = useState<Department[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [semesters, setSemesters] = useState<Semester[]>([])
  const [sections, setSections] = useState<Section[]>([])
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [facultyAssignments, setFacultyAssignments] = useState<FacultySubjectAssignment[]>([])
  const [facultyList, setFacultyList] = useState<Faculty[]>([])

  // Master Timetable & Conflict state
  const [masterTimetable, setMasterTimetable] = useState<TimetableEntry[]>([])
  const [deletedSlots, setDeletedSlots] = useState<DeletedItemRecord[]>([])
  const [selectedFacultyFilter, setSelectedFacultyFilter] = useState('all')
  const [selectedSectionFilter, setSelectedSectionFilter] = useState('all')
  const [selectedDayFilter, setSelectedDayFilter] = useState('all')

  // Modals & Form states
  const [modalType, setModalType] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: string; name: string } | null>(null)
  const [editingSlot, setEditingSlot] = useState<TimetableEntry | null>(null)
  const [slotToDelete, setSlotToDelete] = useState<TimetableEntry | null>(null)

  // Forms
  const [deptForm, setDeptForm] = useState({ name: '', code: '', description: '', hod_id: '' })
  const [courseForm, setCourseForm] = useState({ name: '', code: '', department_id: '', duration: '4 Years', description: '' })
  const [sectionForm, setSectionForm] = useState({ name: 'A', course_id: '', semester_id: '', department_id: '', academic_year: '2024-2025' })
  const [subjectForm, setSubjectForm] = useState({ name: '', code: '', department_id: '', course_id: '', semester: 1, credits: 4, subject_type: 'theory' as any })
  const [assignForm, setAssignForm] = useState({ faculty_id: '', subject_id: '', section_id: '', academic_year: '2024-2025' })
  const [slotForm, setSlotForm] = useState({
    subject_id: '',
    faculty_id: '',
    day_of_week: 1,
    start_time: '09:00',
    end_time: '10:00',
    room: 'Room 402, Block C',
    section: 'A',
    status: 'scheduled' as any,
  })
  const [clashWarning, setClashWarning] = useState<string | null>(null)

  const loadAll = async () => {
    setIsLoading(true)
    try {
      const [d, c, sem, sec, ay, sub, fa, fac, tt, del] = await Promise.all([
        academicService.getDepartments(),
        academicService.getCourses(),
        academicService.getSemesters(),
        academicService.getSections(),
        academicService.getAcademicYears(),
        academicService.getSubjects(),
        academicService.getFacultyAssignments(),
        facultyService.getAllFaculty(),
        timetableService.getAllTimetableEntries(),
        timetableService.getDeletedTimetableEntries(),
      ])
      setDepartments(d)
      setCourses(c)
      setSemesters(sem)
      setSections(sec)
      setAcademicYears(ay)
      setSubjects(sub)
      setFacultyAssignments(fa)
      setFacultyList(fac)
      setMasterTimetable(tt)
      setDeletedSlots(del)
    } catch {
      toast.error('Failed to load academic entities')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
    const unsubscribe = timetableService.subscribeToTimetable(() => {
      loadAll()
    })
    return () => unsubscribe()
  }, [])

  // Live Conflict calculation
  const conflicts = timetableService.findGlobalConflicts(masterTimetable)

  // Conflict check during slot edit
  useEffect(() => {
    if (modalType === 'slot' || editingSlot) {
      const val = timetableService.validateClassClash(
        {
          id: editingSlot?.id,
          day_of_week: slotForm.day_of_week,
          start_time: slotForm.start_time,
          end_time: slotForm.end_time,
          room: slotForm.room,
          faculty_id: slotForm.faculty_id,
          section: slotForm.section,
        },
        masterTimetable
      )
      if (val.hasClash) {
        setClashWarning(val.message || 'Clash detected with another slot.')
      } else {
        setClashWarning(null)
      }
    }
  }, [slotForm, masterTimetable, modalType, editingSlot])

  // Handlers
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

  const handleSaveSlot = async (e: React.FormEvent) => {
    e.preventDefault()
    if (clashWarning) {
      toast.error('Schedule Conflict', clashWarning)
      return
    }

    setIsSubmitting(true)
    try {
      if (editingSlot) {
        await timetableService.updateTimetableEntry(editingSlot.id, slotForm)
        toast.success('Slot Adjusted', 'Master timetable updated successfully.')
        setEditingSlot(null)
      } else {
        const res = await timetableService.addTimetableEntry(slotForm)
        if (res.success) {
          toast.success('Slot Scheduled', 'Added new timetable booking.')
          setModalType(null)
        } else {
          toast.error('Failed', res.error)
        }
      }
      await loadAll()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteEntity = async () => {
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
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDeleteSlot = async () => {
    if (!slotToDelete) return
    setIsSubmitting(true)
    try {
      await timetableService.softDeleteTimetableEntry(slotToDelete.id)
      toast.success('Slot Removed', 'Moved to Recently Deleted tab.')
      setSlotToDelete(null)
      await loadAll()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestoreSlot = async (id: string) => {
    await timetableService.restoreTimetableEntry(id)
    toast.success('Slot Restored', 'Timetable slot restored to active schedule.')
    await loadAll()
  }

  const handlePermanentDeleteSlot = async (id: string) => {
    await timetableService.permanentDeleteTimetableEntry(id)
    toast.success('Slot Erased', 'Record permanently removed.')
    await loadAll()
  }

  // Filter master timetable
  const filteredTimetable = masterTimetable.filter((t) => {
    const matchFaculty = selectedFacultyFilter === 'all' || t.faculty_id === selectedFacultyFilter
    const matchSection = selectedSectionFilter === 'all' || t.section === selectedSectionFilter
    const matchDay = selectedDayFilter === 'all' || t.day_of_week === Number(selectedDayFilter)
    return matchFaculty && matchSection && matchDay && !t.is_deleted
  })

  const tabs = [
    { id: 'master_timetable', label: 'Master Timetable Grid', count: masterTimetable.filter((t) => !t.is_deleted).length },
    {
      id: 'conflicts',
      label: 'Conflict Detector',
      badge: conflicts.length > 0 ? `${conflicts.length} Overlaps` : undefined,
    },
    { id: 'departments', label: 'Departments', count: departments.length },
    { id: 'courses', label: 'Courses', count: courses.length },
    { id: 'subjects', label: 'Subjects', count: subjects.length },
    { id: 'sections', label: 'Sections', count: sections.length },
    { id: 'faculty_assignments', label: 'Faculty Allocation', count: facultyAssignments.length },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedSlots.length > 0 ? String(deletedSlots.length) : undefined,
    },
  ]

  // Columns for DataTables
  const deptColumns: Column<Department>[] = [
    { key: 'code', header: 'Code', sortable: true, render: (r) => <Badge variant="solid">{r.code}</Badge> },
    { key: 'name', header: 'Department Name', sortable: true, render: (r) => <span className="font-bold text-[var(--text-primary)]">{r.name}</span> },
    { key: 'hod_id', header: 'Head of Dept (HOD)', render: (r) => <span className="text-xs text-[var(--text-secondary)]">{r.hod_id || 'Not Assigned'}</span> },
    { key: 'actions', header: 'Actions', render: (r) => <Button variant="danger" size="sm" onClick={() => setDeleteTarget({ type: 'dept', id: r.id, name: r.name })} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>Remove</Button> },
  ]

  const courseColumns: Column<Course>[] = [
    { key: 'code', header: 'Code', sortable: true, render: (r) => <Badge variant="solid">{r.code}</Badge> },
    { key: 'name', header: 'Degree Program', sortable: true, render: (r) => <span className="font-bold text-[var(--text-primary)]">{r.name}</span> },
    { key: 'duration', header: 'Duration', render: (r) => <span className="mono-pill text-[10px]">{r.duration || '4 Years'}</span> },
    { key: 'actions', header: 'Actions', render: (r) => <Button variant="danger" size="sm" onClick={() => setDeleteTarget({ type: 'course', id: r.id, name: r.name })} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>Remove</Button> },
  ]

  const subjectColumns: Column<Subject>[] = [
    { key: 'code', header: 'Code', sortable: true, render: (r) => <Badge variant="solid">{r.code}</Badge> },
    { key: 'name', header: 'Subject Title', sortable: true, render: (r) => <span className="font-bold text-[var(--text-primary)]">{r.name}</span> },
    { key: 'credits', header: 'Credits', sortable: true, render: (r) => <span className="mono-pill text-[10px] font-bold">{r.credits} Credits</span> },
    { key: 'subject_type', header: 'Type', render: (r) => <span className="mono-pill text-[10px] uppercase">{r.subject_type}</span> },
    { key: 'actions', header: 'Actions', render: (r) => <Button variant="danger" size="sm" onClick={() => setDeleteTarget({ type: 'subject', id: r.id, name: r.name })} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>Remove</Button> },
  ]

  const assignmentColumns: Column<FacultySubjectAssignment>[] = [
    { key: 'faculty', header: 'Faculty Member', render: (r) => <span className="font-bold text-[var(--text-primary)]">{r.faculty?.profile?.name || 'Prof. Firdaus'}</span> },
    { key: 'subject', header: 'Course Assigned', render: (r) => <Badge variant="solid">{r.subject?.code} - {r.subject?.name}</Badge> },
    { key: 'section', header: 'Section & Year', render: (r) => <span className="mono-pill text-[10px] font-bold">Sec {r.section?.name || 'A'} ({r.academic_year})</span> },
    { key: 'actions', header: 'Actions', render: (r) => <Button variant="danger" size="sm" onClick={() => setDeleteTarget({ type: 'assignment', id: r.id, name: 'Faculty Assignment' })} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>Unassign</Button> },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Building2 className="w-6 h-6 text-indigo-500" />
            Master Academic Control & Institutional Timetable
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Cross-department timetable master matrix, global conflict detection, curriculum structures, and faculty rosters.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {activeTab === 'master_timetable' && (
            <Button
              size="sm"
              onClick={() => {
                setEditingSlot(null)
                setSlotForm({
                  subject_id: subjects[0]?.id || 'sub-1',
                  faculty_id: facultyList[0]?.id || 'fac-1',
                  day_of_week: 1,
                  start_time: '09:00',
                  end_time: '10:00',
                  room: 'Room 402, Block C',
                  section: 'A',
                  status: 'scheduled',
                })
                setModalType('slot')
              }}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Schedule Slot
            </Button>
          )}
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
              Assign Faculty
            </Button>
          )}
        </div>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* ============================================================
          TAB: MASTER TIMETABLE
         ============================================================ */}
      {activeTab === 'master_timetable' && (
        <div className="space-y-4">
          {/* Filter Toolbar */}
          <div className="p-3.5 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Filter by Faculty"
              value={selectedFacultyFilter}
              onChange={(e) => setSelectedFacultyFilter(e.target.value)}
              className="text-xs h-8.5"
            >
              <option value="all">All Faculty Members ({facultyList.length})</option>
              {facultyList.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.profile?.name || f.employee_id} ({f.designation})
                </option>
              ))}
            </Select>

            <Select
              label="Filter by Section"
              value={selectedSectionFilter}
              onChange={(e) => setSelectedSectionFilter(e.target.value)}
              className="text-xs h-8.5"
            >
              <option value="all">All Sections (A, B, C)</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </Select>

            <Select
              label="Filter by Day"
              value={selectedDayFilter}
              onChange={(e) => setSelectedDayFilter(e.target.value)}
              className="text-xs h-8.5"
            >
              <option value="all">All Days (Monday - Saturday)</option>
              {DAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </Select>
          </div>

          {/* Slots List */}
          <div className="space-y-3">
            {filteredTimetable.length === 0 ? (
              <div className="bento-card p-12 text-center text-xs text-[var(--text-muted)]">
                No timetable entries match the selected filters.
              </div>
            ) : (
              filteredTimetable.map((slot) => (
                <div
                  key={slot.id}
                  className="bento-card p-4 sm:p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--border-strong)] transition-all"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="mono-pill text-[10px] font-bold">
                        {DAYS.find((d) => d.id === slot.day_of_week)?.label}
                      </span>
                      <Badge variant="solid">{slot.subject?.code || 'CS601'}</Badge>
                      <span className="mono-pill text-[10px] font-bold">Sec {slot.section}</span>
                      <span className="mono-pill text-[10px] font-bold uppercase">
                        {slot.status || 'SCHEDULED'}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-[var(--text-primary)]">
                      {slot.subject?.name}
                    </h4>

                    <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] flex-wrap">
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>{formatTime(slot.start_time)} - {formatTime(slot.end_time)}</span>
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>{slot.room}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>{slot.faculty?.profile?.name || 'Prof. Firdaus'}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingSlot(slot)
                        setSlotForm({
                          subject_id: slot.subject_id,
                          faculty_id: slot.faculty_id,
                          day_of_week: slot.day_of_week,
                          start_time: slot.start_time,
                          end_time: slot.end_time,
                          room: slot.room,
                          section: slot.section,
                          status: slot.status || 'scheduled',
                        })
                      }}
                      leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                    >
                      Reassign / Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setSlotToDelete(slot)}
                      leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          TAB: CONFLICT DETECTOR
         ============================================================ */}
      {activeTab === 'conflicts' && (
        <div className="space-y-4">
          {conflicts.length === 0 ? (
            <div className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Zero Schedule Conflicts Detected
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                All {masterTimetable.filter((t) => !t.is_deleted).length} active lecture slots across departments have dedicated rooms and non-overlapping faculty assignments.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center gap-3">
                <ShieldAlert className="w-6 h-6 text-red-500 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-red-600 dark:text-red-400">
                    {conflicts.length} Overlapping Bookings Detected
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Please reassign rooms or adjust timings for the conflicting sessions below.
                  </p>
                </div>
              </div>

              {conflicts.map((c, idx) => (
                <div key={idx} className="bento-card p-4 space-y-2 border-red-500/30">
                  <div className="flex items-center gap-2">
                    <span className="mono-pill text-[10px] bg-red-500/10 text-red-500 font-bold border-red-500/30">
                      {c.type}
                    </span>
                    <p className="text-xs font-bold text-[var(--text-primary)]">{c.description}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {c.entries.map((entry) => (
                      <div key={entry.id} className="p-2.5 rounded-xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] text-xs flex items-center justify-between">
                        <div>
                          <p className="font-bold text-[var(--text-primary)]">{entry.subject?.name} (Sec {entry.section})</p>
                          <span className="text-[11px] text-[var(--text-secondary)] font-mono">{entry.start_time}-{entry.end_time} · {entry.room}</span>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditingSlot(entry)
                            setSlotForm({
                              subject_id: entry.subject_id,
                              faculty_id: entry.faculty_id,
                              day_of_week: entry.day_of_week,
                              start_time: entry.start_time,
                              end_time: entry.end_time,
                              room: entry.room,
                              section: entry.section,
                              status: entry.status || 'scheduled',
                            })
                          }}
                        >
                          Resolve
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          OTHER TABS: DEPARTMENTS, COURSES, SUBJECTS, ALLOCATIONS
         ============================================================ */}
      {activeTab === 'departments' && <DataTable columns={deptColumns} data={departments} searchKey="name" />}
      {activeTab === 'courses' && <DataTable columns={courseColumns} data={courses} searchKey="name" />}
      {activeTab === 'subjects' && <DataTable columns={subjectColumns} data={subjects} searchKey="name" />}
      {activeTab === 'faculty_assignments' && <DataTable columns={assignmentColumns} data={facultyAssignments} searchKey="faculty" />}

      {/* ============================================================
          TAB: RECENTLY DELETED (RECYCLE BIN)
         ============================================================ */}
      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Academic Timetable"
          items={deletedSlots}
          onRestore={handleRestoreSlot}
          onPermanentDelete={handlePermanentDeleteSlot}
          isLoading={isLoading}
        />
      )}

      {/* Slot Add / Edit Modal */}
      <Modal
        isOpen={modalType === 'slot' || Boolean(editingSlot)}
        onClose={() => {
          setModalType(null)
          setEditingSlot(null)
        }}
        title={editingSlot ? 'Adjust Timetable Slot' : 'Create Master Timetable Slot'}
        subtitle="Manage classroom booking and faculty assignment"
        maxWidth="md"
      >
        <form onSubmit={handleSaveSlot} className="space-y-4">
          <Select
            label="Subject"
            required
            value={slotForm.subject_id}
            onChange={(e) => setSlotForm({ ...slotForm, subject_id: e.target.value })}
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} - {s.name}
              </option>
            ))}
          </Select>

          <Select
            label="Assigned Faculty Instructor"
            required
            value={slotForm.faculty_id}
            onChange={(e) => setSlotForm({ ...slotForm, faculty_id: e.target.value })}
          >
            {facultyList.map((f) => (
              <option key={f.id} value={f.id}>
                {f.profile?.name || f.employee_id} ({f.designation})
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Day of Week"
              value={slotForm.day_of_week}
              onChange={(e) => setSlotForm({ ...slotForm, day_of_week: Number(e.target.value) })}
            >
              {DAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </Select>
            <Select
              label="Section"
              value={slotForm.section}
              onChange={(e) => setSlotForm({ ...slotForm, section: e.target.value })}
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Start Time"
              type="time"
              required
              value={slotForm.start_time}
              onChange={(e) => setSlotForm({ ...slotForm, start_time: e.target.value })}
            />
            <Input
              label="End Time"
              type="time"
              required
              value={slotForm.end_time}
              onChange={(e) => setSlotForm({ ...slotForm, end_time: e.target.value })}
            />
          </div>

          <Input
            label="Room / Venue"
            required
            placeholder="Room 402, Block C"
            value={slotForm.room}
            onChange={(e) => setSlotForm({ ...slotForm, room: e.target.value })}
          />

          <Select
            label="Slot Status"
            value={slotForm.status}
            onChange={(e) => setSlotForm({ ...slotForm, status: e.target.value as any })}
          >
            <option value="scheduled">Scheduled</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="cancelled">Cancelled</option>
          </Select>

          {clashWarning && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{clashWarning}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setModalType(null)
                setEditingSlot(null)
              }}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              {editingSlot ? 'Save Adjustments' : 'Add Slot'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Entity Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteEntity}
        title="Remove Academic Entity"
        message={`Are you sure you want to remove ${deleteTarget?.name}?`}
        confirmText="Remove Record"
        variant="danger"
        isLoading={isSubmitting}
      />

      {/* Delete Timetable Slot Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(slotToDelete)}
        onClose={() => setSlotToDelete(null)}
        onConfirm={handleSoftDeleteSlot}
        title="Remove Master Timetable Slot"
        message={`Are you sure you want to remove ${slotToDelete?.subject?.code} (${slotToDelete?.start_time} - ${slotToDelete?.end_time})?`}
        confirmText="Move to Trash"
        variant="danger"
        subtext="You can restore this slot at any time from the Recently Deleted tab."
        isLoading={isSubmitting}
      />
    </div>
  )
}
