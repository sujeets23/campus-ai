import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Users, Calendar, ArrowRight, Clock, Award, FolderOpen } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { facultyService } from '@/services/facultyService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingState } from '@/components/ui/LoadingState'
import type { FacultyClass } from '@/types'

export function FacultyClasses() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    facultyService.getMyClasses(facultyId).then((cls) => {
      setClasses(cls)
      setIsLoading(false)
    })
  }, [facultyId])

  if (isLoading) {
    return <LoadingState message="Loading your assigned courses and student classes..." />
  }

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          My Teaching Classes & Curriculum Hub
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Classes, lecture sections, and laboratory courses officially assigned to your faculty profile.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {classes.map((cls) => (
          <Card key={cls.id} hover className="space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="solid">{cls.subject_code}</Badge>
                <span className="mono-pill text-[10px] font-bold">SECTION {cls.section_name}</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{cls.subject_name}</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-1">{cls.course_name}</p>
              </div>

              <div className="p-3 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Department</span>
                  <span className="font-semibold">{cls.department_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Enrolled Students</span>
                  <span className="font-bold font-mono">{cls.student_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Credits / Type</span>
                  <span className="font-mono">{cls.credits} Credits ({cls.subject_type})</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <Link to={`/faculty/classes/${cls.id}`} className="w-full">
                <Button size="sm" className="w-full" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Open Class Hub
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
