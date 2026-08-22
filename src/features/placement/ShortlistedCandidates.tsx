import { useState } from 'react'
import { UserCheck, Building2, Calendar, Mail, Phone, CheckCircle2 } from 'lucide-react'

interface ShortlistEntry {
  id: string
  studentName: string
  rollNo: string
  company: string
  role: string
  round: string
  scheduledAt: string
}

const INITIAL_SHORTLIST: ShortlistEntry[] = [
  { id: 'sl-1', studentName: 'Firdaus', rollNo: 'CS21B003', company: 'Amazon AWS', role: 'Cloud Support Associate', round: 'Technical Interview 1', scheduledAt: '2024-03-28 10:30 AM' },
  { id: 'sl-2', studentName: 'Pooja Hegde', rollNo: 'CS21B018', company: 'Infosys', role: 'Specialist Programmer', round: 'HR Discussion', scheduledAt: '2024-03-29 02:00 PM' },
  { id: 'sl-3', studentName: 'Karan Patel', rollNo: 'CS21B095', company: 'Microsoft', role: 'Systems Engineer', round: 'System Design', scheduledAt: '2024-04-05 11:00 AM' },
]

export function ShortlistedCandidates() {
  const [candidates, setCandidates] = useState(INITIAL_SHORTLIST)

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Shortlisted Candidate Pool</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Candidates currently undergoing technical evaluations and interview rounds</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {candidates.map((c) => (
          <div key={c.id} className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-xs font-mono">
                  {c.rollNo}
                </span>
                <span className="mono-pill text-[10px]">
                  {c.round}
                </span>
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{c.studentName}</h3>
              <p className="text-xs text-[var(--text-secondary)] font-semibold">{c.company}</p>
              <p className="text-xs text-[var(--text-secondary)]">Role: {c.role}</p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Time: <strong className="text-[var(--text-primary)] font-mono">{c.scheduledAt}</strong></span>
              <span className="text-[var(--text-primary)] font-semibold font-mono">Active Round</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
