import { useState } from 'react'
import { BookOpen, Users, Calendar, Clock, Layers, Award, FileText, CheckCircle2 } from 'lucide-react'
import { MOCK_SUBJECTS } from '@/lib/mockData'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { Subject } from '@/types'

export function FacultyCourses() {
  const courses = MOCK_SUBJECTS.slice(0, 4)
  const [selectedCourseForSyllabus, setSelectedCourseForSyllabus] = useState<Subject | null>(null)

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Assigned Courseware & Modules
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Syllabus modules, section allocations, credit structure, and instructional load.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {courses.map((course) => (
          <div key={course.id} className="bento-card p-6 space-y-4 hover:border-[var(--border-strong)] transition-all flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="mono-pill text-xs font-bold">
                    {course.code}
                  </span>
                  <h3 className="text-base font-bold text-[var(--text-primary)] pt-1">{course.name}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Semester {course.semester} · {course.credits} Credits · {course.subject_type.toUpperCase()}
                  </p>
                </div>

                <span className="mono-pill text-xs bg-emerald-500/10 text-emerald-500 font-bold border-emerald-500/30">
                  Instruction Active
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] p-3.5 rounded-2xl text-center text-xs font-mono">
                <div>
                  <span className="text-[10px] text-[var(--text-muted)] block uppercase">Sections</span>
                  <span className="font-bold text-[var(--text-primary)]">Sec A & B</span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--text-muted)] block uppercase">Enrolled</span>
                  <span className="font-bold text-[var(--text-primary)]">118 Total</span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--text-muted)] block uppercase">Workload</span>
                  <span className="font-bold text-[var(--text-primary)]">4 Hrs / Wk</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">
                Syllabus Coverage: <strong className="text-[var(--text-primary)] font-mono">74%</strong>
              </span>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setSelectedCourseForSyllabus(course as Subject)}
                rightIcon={<FileText className="w-3.5 h-3.5" />}
              >
                View Syllabus
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* VIEW SYLLABUS MODAL */}
      <Modal
        isOpen={!!selectedCourseForSyllabus}
        onClose={() => setSelectedCourseForSyllabus(null)}
        title={`Course Curriculum & Syllabus: ${selectedCourseForSyllabus?.name}`}
        subtitle={`${selectedCourseForSyllabus?.code} · ${selectedCourseForSyllabus?.credits} Credits · Semester ${selectedCourseForSyllabus?.semester}`}
        maxWidth="2xl"
      >
        {selectedCourseForSyllabus && (
          <div className="space-y-4 text-left">
            <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">
                Course Description & Pedagogical Goals
              </h4>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                Comprehensive academic coverage of {selectedCourseForSyllabus.name}. Students explore theoretical models, algorithmic derivations, industry architectural paradigms, and lab implementations.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">
                Curriculum Modules Breakdown
              </h4>
              <div className="space-y-2 text-xs">
                <div className="p-3.5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--text-primary)] font-mono">Unit 1: Foundations & Architecture</span>
                    <span className="mono-pill text-[10px]">12 Lecture Hours</span>
                  </div>
                  <p className="text-[var(--text-secondary)]">System taxonomy, distributed clocks, replication models, and baseline consensus.</p>
                </div>
                <div className="p-3.5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--text-primary)] font-mono">Unit 2: Protocols & Fault Recovery</span>
                    <span className="mono-pill text-[10px]">14 Lecture Hours</span>
                  </div>
                  <p className="text-[var(--text-secondary)]">Paxos and Raft protocols, two-phase commit, Byzantine fault tolerance, and gossip protocols.</p>
                </div>
                <div className="p-3.5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--text-primary)] font-mono">Unit 3: Cloud Scale Storage & Benchmarks</span>
                    <span className="mono-pill text-[10px]">10 Lecture Hours</span>
                  </div>
                  <p className="text-[var(--text-secondary)]">DHT protocols, Cassandra/Dynamo storage engines, CAP theorem trade-offs, and micro-benchmarking.</p>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] text-xs space-y-1 font-mono">
              <span className="font-bold text-[var(--text-primary)]">Prescribed Reading:</span>
              <p className="text-[var(--text-secondary)]">1. Distributed Systems: Principles and Paradigms (Tanenbaum & Van Steen)</p>
              <p className="text-[var(--text-secondary)]">2. Designing Data-Intensive Applications (Martin Kleppmann)</p>
            </div>

            <div className="flex justify-end pt-2 border-t border-[var(--border-subtle)]">
              <Button variant="secondary" size="sm" onClick={() => setSelectedCourseForSyllabus(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
