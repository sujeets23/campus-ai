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
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Recruitment Drives Schedule</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Coordinate campus interview schedules, online coding tests, and recruiter visits</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="mono-btn-primary"
        >
          <Plus className="w-4 h-4" />
          Schedule Placement Drive
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {successMsg}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {drives.map((d) => (
          <div key={d.id} className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all">
            <div className="space-y-2">
              <span className="mono-pill text-[10px]">
                Drive Scheduled
              </span>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{d.company}</h3>
              <p className="text-xs font-semibold text-[var(--text-primary)]">Role: {d.targetRoles}</p>
              <p className="text-xs text-[var(--text-secondary)]"><strong className="text-[var(--text-primary)]">Rounds:</strong> {d.rounds}</p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>{formatDate(d.date)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span className="truncate">{d.venue}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-card)] rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-[var(--border-strong)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">Schedule Placement Drive</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Company Name</label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Microsoft India"
                  className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Drive Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Venue / Mode</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Auditorium Hall C"
                    className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Target Roles</label>
                <input
                  type="text"
                  value={targetRoles}
                  onChange={(e) => setTargetRoles(e.target.value)}
                  placeholder="e.g. Software Engineer / QA Engineer"
                  className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Rounds Structure</label>
                <input
                  type="text"
                  value={rounds}
                  onChange={(e) => setRounds(e.target.value)}
                  placeholder="e.g. Coding Assessment + Tech Round 1 + HR"
                  className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="mono-btn-primary py-2.5 px-5 text-xs"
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
