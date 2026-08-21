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
  { id: 'sl-1', studentName: 'Arjun Sharma', rollNo: '21CS042', company: 'Tata Consultancy Services', role: 'Assistant Systems Engineer', round: 'Technical Interview 1', scheduledAt: '2024-03-28 10:30 AM' },
  { id: 'sl-2', studentName: 'Pooja Hegde', rollNo: '21CS018', company: 'Infosys', role: 'Specialist Programmer', round: 'HR Discussion', scheduledAt: '2024-03-29 02:00 PM' },
  { id: 'sl-3', studentName: 'Karan Patel', rollNo: '21CS095', company: 'Amazon', role: 'Cloud Support', round: 'System Design', scheduledAt: '2024-04-05 11:00 AM' },
]

export function ShortlistedCandidates() {
  const [candidates, setCandidates] = useState(INITIAL_SHORTLIST)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Shortlisted Candidate Pool</h1>
        <p className="text-xs text-slate-500 mt-1">Candidates currently undergoing interview and technical assessment rounds</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {candidates.map((c) => (
          <div key={c.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between hover:shadow-md transition-all">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                  {c.rollNo}
                </span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                  {c.round}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{c.studentName}</h3>
              <p className="text-xs text-purple-700 font-semibold">{c.company}</p>
              <p className="text-xs text-slate-500">Role: {c.role}</p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Time: <strong>{c.scheduledAt}</strong></span>
              <span className="text-emerald-600 font-semibold">Active</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
