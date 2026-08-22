import { useState, useEffect } from 'react'
import {
  FileSpreadsheet, Save, Download, RefreshCw, CheckCircle2,
  AlertCircle, Award, Check
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { facultyService } from '@/services/facultyService'
import { assessmentService } from '@/services/assessmentService'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { Student, FacultyClass, Assessment } from '@/types'

export function FacultyGradebook() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [selectedClassId, setSelectedClassId] = useState('')
  const [students, setStudents] = useState<Student[]>([])
  const [assessments, setAssessments] = useState<Assessment[]>([])

  // Student Marks Map: studentId -> assessmentId -> number
  const [marksGrid, setMarksGrid] = useState<Record<string, Record<string, number>>>({
    'stu-1': { 'asm-1': 44, 'asm-2': 18 },
    'stu-2': { 'asm-1': 40, 'asm-2': 16 },
    'stu-3': { 'asm-1': 38, 'asm-2': 15 },
    'stu-4': { 'asm-1': 22, 'asm-2': 8 },
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      facultyService.getMyClasses(facultyId),
      facultyService.getClassStudents(),
      assessmentService.getAssessments(facultyId),
    ]).then(([cls, stus, assess]) => {
      setClasses(cls)
      if (cls.length > 0) setSelectedClassId(cls[0].id)
      setStudents(stus)
      setAssessments(assess.length > 0 ? assess : [
        { id: 'asm-1', name: 'Internal Assessment 1', type: 'internal', max_marks: 50, assessment_date: '2025-03-15', status: 'published', faculty_id: facultyId, subject_id: 'sub-1' },
        { id: 'asm-2', name: 'Quiz 1: Concurrency', type: 'quiz', max_marks: 20, assessment_date: '2025-03-22', status: 'published', faculty_id: facultyId, subject_id: 'sub-1' },
      ])
      setIsLoading(false)
    })
  }, [facultyId])

  const handleMarkChange = (studentId: string, assessmentId: string, value: string, maxMarks: number) => {
    const num = value === '' ? 0 : parseFloat(value)
    if (isNaN(num)) return
    if (num > maxMarks) {
      toast.error(`Score cannot exceed maximum mark (${maxMarks})`)
      return
    }

    setMarksGrid((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [assessmentId]: Math.max(0, num),
      },
    }))
  }

  const handleSaveMarks = async () => {
    setIsSubmitting(true)
    try {
      const batch: { assessment_id: string; student_id: string; marks_obtained: number }[] = []
      Object.entries(marksGrid).forEach(([student_id, assessMap]) => {
        Object.entries(assessMap).forEach(([assessment_id, marks_obtained]) => {
          batch.push({ assessment_id, student_id, marks_obtained })
        })
      })

      await assessmentService.saveMarksBatch(batch)
      toast.success('Gradebook Saved', 'All student assessment scores successfully committed.')
    } catch (err: any) {
      toast.error('Failed to save gradebook', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const exportGradebookCSV = () => {
    const headers = ['Roll No', 'Student Name', ...assessments.map((a) => `${a.name} (${a.max_marks})`), 'Total Score', 'Percentage', 'Grade']
    const totalPossible = assessments.reduce((sum, a) => sum + a.max_marks, 0) || 1

    const rows = students.map((stu) => {
      const stuMarks = marksGrid[stu.id] || {}
      let studentTotal = 0
      const scoreCols = assessments.map((a) => {
        const score = stuMarks[a.id] ?? 0
        studentTotal += score
        return score
      })
      const pct = Math.round((studentTotal / totalPossible) * 100)
      const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : 'F'

      return [stu.roll_no, `"${stu.profile?.name}"`, ...scoreCols, studentTotal, `${pct}%`, grade]
    })

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `gradebook_export_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const totalMaxMarks = assessments.reduce((sum, a) => sum + a.max_marks, 0) || 1

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Interactive Gradebook & Marks Matrix
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Inline editable assessment scores with instant validation, total SGPA projection, and CSV export.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={exportGradebookCSV}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export CSV
          </Button>
          <Button
            size="sm"
            onClick={handleSaveMarks}
            isLoading={isSubmitting}
            leftIcon={<Save className="w-3.5 h-3.5" />}
          >
            Commit Grades
          </Button>
        </div>
      </div>

      {/* Class Selector Bar */}
      <Card className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <Select
            label="Assigned Subject & Section"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.subject_code}: {c.subject_name} (Sec {c.section_name})
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono text-[var(--text-muted)] self-end sm:self-auto">
          <span>Assessments: {assessments.length}</span>
          <span>·</span>
          <span>Max Marks: {totalMaxMarks} Pts</span>
          <span>·</span>
          <span>Students: {students.length}</span>
        </div>
      </Card>

      {/* Interactive Gradebook Spreadsheet */}
      <div className="bento-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[var(--bg-card-muted)] border-b border-[var(--border-subtle)] font-mono text-[10px] uppercase text-[var(--text-muted)]">
                <th className="px-4 py-3 font-bold">Roll No</th>
                <th className="px-4 py-3 font-bold">Student Name</th>
                {assessments.map((a) => (
                  <th key={a.id} className="px-4 py-3 font-bold text-center">
                    <div>{a.name}</div>
                    <div className="text-[9px] text-[var(--text-secondary)]">Max {a.max_marks} Pts</div>
                  </th>
                ))}
                <th className="px-4 py-3 font-bold text-center">Total Score</th>
                <th className="px-4 py-3 font-bold text-center">Percentage</th>
                <th className="px-4 py-3 font-bold text-center">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {students.map((stu) => {
                const stuMarks = marksGrid[stu.id] || {}
                let totalObtained = 0
                assessments.forEach((a) => {
                  totalObtained += stuMarks[a.id] ?? 0
                })
                const pct = Math.round((totalObtained / totalMaxMarks) * 100)
                const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : 'F'

                return (
                  <tr key={stu.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[var(--text-primary)]">
                      <span className="mono-pill text-[10px]">{stu.roll_no}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[var(--text-primary)]">{stu.profile?.name}</div>
                    </td>

                    {/* Inline Editable Assessment Columns */}
                    {assessments.map((a) => {
                      const val = stuMarks[a.id] ?? ''
                      return (
                        <td key={a.id} className="px-3 py-2 text-center">
                          <input
                            type="number"
                            min={0}
                            max={a.max_marks}
                            step={0.5}
                            value={val}
                            onChange={(e) => handleMarkChange(stu.id, a.id, e.target.value, a.max_marks)}
                            className="w-16 px-2 py-1 text-center font-mono font-bold text-xs rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] focus:outline-none focus:border-[var(--text-primary)] transition-colors"
                          />
                        </td>
                      )
                    })}

                    <td className="px-4 py-3 font-mono font-bold text-center text-xs">
                      {totalObtained} / {totalMaxMarks}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-center text-xs">
                      <span className={pct < 50 ? 'text-red-500' : 'text-emerald-500'}>{pct}%</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="mono-pill text-[10px] font-bold font-mono">{grade}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
