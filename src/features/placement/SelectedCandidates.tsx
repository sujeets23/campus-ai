import { useState } from 'react'
import { Award, Building2, Download, CheckCircle2 } from 'lucide-react'

interface OfferEntry {
  id: string
  studentName: string
  rollNo: string
  company: string
  role: string
  packageCtc: string
  offerDate: string
}

const INITIAL_OFFERS: OfferEntry[] = [
  { id: 'off-1', studentName: 'Firdaus', rollNo: 'CS21B003', company: 'Amazon', role: 'SDE 1', packageCtc: '24.0 LPA', offerDate: '2024-02-14' },
  { id: 'off-2', studentName: 'Deepa Krishnan', rollNo: 'CS21B022', company: 'Microsoft', role: 'Associate Consultant', packageCtc: '18.5 LPA', offerDate: '2024-02-20' },
  { id: 'off-3', studentName: 'Sanjay Nair', rollNo: 'CS21B071', company: 'TCS Digital', role: 'Systems Engineer', packageCtc: '7.5 LPA', offerDate: '2024-03-01' },
]

export function SelectedCandidates() {
  const [offers] = useState(INITIAL_OFFERS)

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Confirmed Job Offers</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Record of verified campus placement offers and compensation breakdown</p>
        </div>

        <button
          onClick={() => alert('Offer Ledger downloaded!')}
          className="mono-btn-primary"
        >
          <Download className="w-4 h-4" />
          Export Offers Ledger (.XLSX)
        </button>
      </div>

      <div className="bento-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-card-muted)] border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase text-[10px] font-mono">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">Candidate</th>
                <th className="py-3.5 px-4 sm:px-6">Roll Number</th>
                <th className="py-3.5 px-4 sm:px-6">Company</th>
                <th className="py-3.5 px-4 sm:px-6">Role</th>
                <th className="py-3.5 px-4 sm:px-6">CTC Package</th>
                <th className="py-3.5 px-4 sm:px-6">Offer Date</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {offers.map((off) => (
                <tr key={off.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                  <td className="py-3.5 px-4 sm:px-6 font-bold text-[var(--text-primary)]">{off.studentName}</td>
                  <td className="py-3.5 px-4 sm:px-6 font-mono font-bold text-[var(--text-primary)]">{off.rollNo}</td>
                  <td className="py-3.5 px-4 sm:px-6 text-[var(--text-secondary)] font-semibold">{off.company}</td>
                  <td className="py-3.5 px-4 sm:px-6 text-[var(--text-primary)]">{off.role}</td>
                  <td className="py-3.5 px-4 sm:px-6">
                    <span className="mono-pill text-xs font-mono font-bold">
                      {off.packageCtc}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 sm:px-6 text-[var(--text-muted)] font-mono">{off.offerDate}</td>
                  <td className="py-3.5 px-4 sm:px-6 text-right">
                    <span className="mono-pill text-[10px]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Offer Accepted
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
