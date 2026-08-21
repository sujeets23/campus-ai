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
  { id: 'off-1', studentName: 'Rohan Gupta', rollNo: '21CS004', company: 'Amazon', role: 'SDE 1', packageCtc: '24.0 LPA', offerDate: '2024-02-14' },
  { id: 'off-2', studentName: 'Deepa Krishnan', rollNo: '21CS022', company: 'Microsoft', role: 'Associate Consultant', packageCtc: '18.5 LPA', offerDate: '2024-02-20' },
  { id: 'off-3', studentName: 'Sanjay Nair', rollNo: '21CS071', company: 'TCS Digital', role: 'Systems Engineer', packageCtc: '7.5 LPA', offerDate: '2024-03-01' },
]

export function SelectedCandidates() {
  const [offers] = useState(INITIAL_OFFERS)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Confirmed Job Offers</h1>
          <p className="text-xs text-slate-500 mt-1">Record of verified campus placement offers and compensation breakdown</p>
        </div>

        <button
          onClick={() => alert('Offer Ledger downloaded!')}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-amber-600/20"
        >
          <Download className="w-4 h-4" />
          Export Offers Ledger (.XLSX)
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Roll Number</th>
                <th className="py-3.5 px-4">Company</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">CTC Package</th>
                <th className="py-3.5 px-4">Offer Date</th>
                <th className="py-3.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {offers.map((off) => (
                <tr key={off.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{off.studentName}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{off.rollNo}</td>
                  <td className="py-3.5 px-4 text-purple-700 font-semibold">{off.company}</td>
                  <td className="py-3.5 px-4 text-slate-700">{off.role}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      {off.packageCtc}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">{off.offerDate}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> Offer Accepted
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
