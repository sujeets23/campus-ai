import { useState } from 'react'
import { Calendar, Plus, Building2, MapPin, Clock, Users, X, CheckCircle2 } from 'lucide-react'
import { MOCK_COMPANIES } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

interface Drive {
  id: string
  company: string
  date: string
  venue: string
  rounds: string
  targetRoles: string
}

const INITIAL_DRIVES: Drive[] = [
  { id: 'drive-1', company: 'Tata Consultancy Services', date: '2024-03-25', venue: 'Virtual (Teams) & Lab 4', rounds: 'Online Assessment + Technical + HR', targetRoles: 'Assistant Systems Engineer' },
  { id: 'drive-2', company: 'Infosys Technologies', date: '2024-04-02', venue: 'Auditorium Hall B', rounds: 'HackWithInfy / Technical Interview', targetRoles: 'Specialist Programmer' },
  { id: 'drive-3', company: 'Amazon AWS', date: '2024-04-10', venue: 'Virtual Online Assessment', rounds: 'Online Coding + System Design + Bar Raiser', targetRoles: 'Cloud Support Associate' },
]

export function PlacementDrives() {
  const [drives, setDrives] = useState<Drive[]>(INITIAL_DRIVES)
  const [showModal, setShowModal] = useState(false)
  const [company, setCompany] = useState('')
  const [date, setDate] = useState('')
  const [venue, setVenue] = useState('')
  const [rounds, setRounds] = useState('Aptitude + Technical + HR')
  const [targetRoles, setTargetRoles] = useState('Software Engineer')
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!company || !date) return

    const newDrive: Drive = {
      id: `drive-${Date.now()}`,
      company,
      date,
      venue: venue || 'Campus Main Block',
      rounds,
      targetRoles
    }

    setDrives([newDrive, ...drives])
    setShowModal(false)
    setCompany('')
    setSuccessMsg('Placement drive scheduled and broadcasted!')
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Recruitment Drives Schedule</h1>
          <p className="text-xs text-slate-500 mt-1">Coordinate campus interview schedules, online coding tests, and recruiter visits</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-amber-600/20"
        >
          <Plus className="w-4 h-4" />
          + Create Placement Drive
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {drives.map((d) => (
          <div key={d.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all">
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded bg-amber-100 text-amber-900">
                Drive Scheduled
              </span>
              <h3 className="text-base font-bold text-slate-900">{d.company}</h3>
              <p className="text-xs font-semibold text-purple-700">Role: {d.targetRoles}</p>
              <p className="text-xs text-slate-600"><strong>Selection Rounds:</strong> {d.rounds}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{formatDate(d.date)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{d.venue}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Schedule Placement Drive</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Company Name</label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Microsoft India"
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Drive Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Venue / Mode</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Auditorium Hall C"
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target Roles</label>
                <input
                  type="text"
                  value={targetRoles}
                  onChange={(e) => setTargetRoles(e.target.value)}
                  placeholder="e.g. Software Engineer / QA Engineer"
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Rounds Structure</label>
                <input
                  type="text"
                  value={rounds}
                  onChange={(e) => setRounds(e.target.value)}
                  placeholder="e.g. Coding Assessment + Tech Round 1 + HR"
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-md shadow-amber-600/20"
                >
                  Schedule Drive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
