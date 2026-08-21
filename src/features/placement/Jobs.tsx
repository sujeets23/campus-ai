import { useState } from 'react'
import { Briefcase, Plus, Building2, MapPin, DollarSign, Calendar, Trash2, X, CheckCircle2 } from 'lucide-react'
import { MOCK_PLACEMENTS, MOCK_COMPANIES } from '@/lib/mockData'
import type { Placement } from '@/types'
import { formatDate } from '@/lib/utils'

export function Jobs() {
  const [jobs, setJobs] = useState<Placement[]>(MOCK_PLACEMENTS)
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [companyId, setCompanyId] = useState(MOCK_COMPANIES[0]?.id ?? 'comp-1')
  const [packageCtc, setPackageCtc] = useState('10.5 LPA')
  const [location, setLocation] = useState('Bengaluru / Hybrid')
  const [minCgpa, setMinCgpa] = useState('7.5')
  const [deadline, setDeadline] = useState('')
  const [description, setDescription] = useState('')
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title) return

    const newJob: Placement = {
      id: `place-${Date.now()}`,
      company_id: companyId,
      role: title,
      title,
      description,
      package_lpa: parseFloat(packageCtc) || 10.0,
      package_ctc: packageCtc,
      location,
      work_mode: 'hybrid',
      required_skills: ['Software Development', 'Algorithms'],
      eligibility_criteria: {
        min_cgpa: parseFloat(minCgpa) || 7.0,
        max_backlogs: 0,
        departments: ['CSE', 'ECE'],
        courses: ['B.Tech'],
        semesters: [6, 7, 8]
      },
      eligibility_cgpa: parseFloat(minCgpa) || 7.0,
      application_deadline: deadline || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      deadline: deadline || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      company: MOCK_COMPANIES.find(c => c.id === companyId),
      is_applied: false,
      is_eligible: true
    }

    setJobs([newJob, ...jobs])
    setShowModal(false)
    setTitle('')
    setDescription('')
    setSuccessMsg(`Job opening "${title}" published across Student portals!`)
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  const handleDelete = (id: string) => {
    setJobs(prev => prev.filter(j => j.id !== id))
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Job Openings & Eligibility Criteria</h1>
          <p className="text-xs text-slate-500 mt-1">Create job opportunities, configure eligible branches, CGPA cutoffs, and compensation</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-amber-600/20"
        >
          <Plus className="w-4 h-4" />
          + Post Job
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {jobs.map((j) => (
          <div key={j.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-sm border border-purple-100">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{j.title}</h3>
                    <p className="text-xs text-purple-700 font-semibold">{j.company?.name}</p>
                  </div>
                </div>

                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  {j.package_ctc}
                </span>
              </div>

              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">{j.description}</p>

              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl text-xs text-slate-500">
                <div>Min CGPA: <strong>{j.eligibility_cgpa}</strong></div>
                <div>Location: <strong>{j.location}</strong></div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-400">Deadline: <strong>{formatDate(j.deadline || j.application_deadline || new Date().toISOString())}</strong></span>
              <button
                onClick={() => handleDelete(j.id)}
                className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Post New Job Opening</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Job Role / Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Associate Software Development Engineer"
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Company</label>
                  <select
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {MOCK_COMPANIES.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">CTC Package</label>
                  <input
                    type="text"
                    required
                    value={packageCtc}
                    onChange={(e) => setPackageCtc(e.target.value)}
                    placeholder="e.g. 12.0 LPA"
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Min CGPA Required</label>
                  <input
                    type="text"
                    value={minCgpa}
                    onChange={(e) => setMinCgpa(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Work Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Application Deadline</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Job Description & Responsibilities</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Key responsibilities, technical requirements, stack..."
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
                  Publish Job Posting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
