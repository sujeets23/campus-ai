import { useState, useEffect } from 'react'
import { AlertTriangle, Plus, MessageSquare, CheckCircle2, ShieldAlert } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { facultyService, type AtRiskStudentInfo } from '@/services/facultyService'
import { studyMaterialService } from '@/services/studyMaterialService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'

export function FacultyAtRisk() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [atRiskStudents, setAtRiskStudents] = useState<AtRiskStudentInfo[]>([])
  const [selectedStudent, setSelectedStudent] = useState<AtRiskStudentInfo | null>(null)
  const [remark, setRemark] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const list = await facultyService.getAtRiskStudents(facultyId)
      setAtRiskStudents(list)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [facultyId])

  const handleSaveIntervention = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedStudent || !remark.trim()) return

    setIsSubmitting(true)
    try {
      await studyMaterialService.addFacultyRemark({
        student_id: selectedStudent.student.id,
        faculty_id: facultyId,
        category: 'academic',
        remark: `[INTERVENTION]: ${remark}`,
        is_private: true,
      })
      toast.success('Intervention Saved', 'Counseling note logged to student profile.')
      setSelectedStudent(null)
      setRemark('')
    } catch (err: any) {
      toast.error('Failed to log note', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          At-Risk Student Monitoring & Academic Early Warning
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Automated rule-based detection of students falling below attendance thresholds or failing internal evaluations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {atRiskStudents.map((item) => (
          <Card key={item.student.id} className="space-y-4 border-red-500/30 bg-red-500/5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="mono-pill text-[10px] bg-red-500/10 text-red-500 font-bold border-red-500/30">
                    CRITICAL SHORTAGE
                  </span>
                  <span className="mono-pill text-[10px] font-bold">{item.student.roll_no}</span>
                </div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{item.student.profile?.name}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{item.subjectName} · {item.student.profile?.email}</p>
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => setSelectedStudent(item)} leftIcon={<MessageSquare className="w-3.5 h-3.5" />}>
                  Log Counseling Note
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 p-3 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] text-xs">
              <div>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">ATTENDANCE</span>
                <p className="font-bold font-mono text-red-500 text-sm">{item.attendancePercentage}%</p>
              </div>
              <div>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">AVG MARKS</span>
                <p className="font-bold font-mono text-amber-500 text-sm">{item.averageMarks}%</p>
              </div>
              <div>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">MISSING WORK</span>
                <p className="font-bold font-mono text-red-500 text-sm">{item.missingAssignments} Tasks</p>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <span className="text-xs font-bold text-[var(--text-primary)]">Triggered Risk Flags:</span>
              <ul className="space-y-1 text-xs text-red-500">
                {item.reasons.map((r, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <span>⚠️</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        title={`Counseling & Intervention Note: ${selectedStudent?.student.profile?.name}`}
        subtitle="Log private advisory observation"
        maxWidth="md"
      >
        <form onSubmit={handleSaveIntervention} className="space-y-4">
          <Textarea
            label="Intervention Details"
            required
            rows={4}
            placeholder="Record counseling session outcome, student explanation, or remedial assignment assigned..."
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setSelectedStudent(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              Save Note
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
