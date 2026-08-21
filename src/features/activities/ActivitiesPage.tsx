import { useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { formatDate } from '@/lib/utils'
import { Award, Plus, Upload, CheckCircle2, ShieldCheck, Trophy, Sparkles } from 'lucide-react'
import { useActivities, useAddActivity } from '@/hooks/useCampusData'
import type { ActivityCategory } from '@/types'

export function ActivitiesPage() {
  const { user } = useAuth()
  const studentId = user?.student?.id ?? 'student-1'

  const { data: activities = [] } = useActivities(studentId)
  const addActivityMutation = useAddActivity()

  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ActivityCategory>('hackathon')
  const [organizer, setOrganizer] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [description, setDescription] = useState('')

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title) return

    await addActivityMutation.mutateAsync({
      studentId,
      activity: {
        title,
        category,
        organizer,
        date,
        description,
        certificateUrl: 'https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&q=80&w=400',
      },
    })

    setShowModal(false)
    setTitle('')
    setOrganizer('')
    setDescription('')
  }

  const categoryIcons: Record<ActivityCategory, React.ReactNode> = {
    hackathon: <Trophy className="w-5 h-5 text-amber-500" />,
    competition: <Award className="w-5 h-5 text-purple-500" />,
    certification: <ShieldCheck className="w-5 h-5 text-blue-500" />,
    workshop: <Sparkles className="w-5 h-5 text-indigo-500" />,
    seminar: <Sparkles className="w-5 h-5 text-emerald-500" />,
    sports: <Award className="w-5 h-5 text-rose-500" />,
    club: <Sparkles className="w-5 h-5 text-teal-500" />,
    volunteering: <Award className="w-5 h-5 text-amber-600" />,
    project: <Award className="w-5 h-5 text-violet-500" />,
    other: <Award className="w-5 h-5 text-gray-500" />
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Award className="w-6 h-6 text-indigo-600" />
            Student Achievement Portfolio
          </h1>
          <p className="text-sm text-gray-500 mt-1">Co-curricular milestones, certifications, and verified awards</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-sm w-fit"
        >
          <Plus className="w-4 h-4" />
          Add Achievement
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Verified', value: activities.length, icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />, bg: 'bg-emerald-50 text-emerald-900' },
          { label: 'Hackathons', value: activities.filter(a => a.category === 'hackathon').length, icon: <Trophy className="w-4 h-4 text-amber-600" />, bg: 'bg-amber-50 text-amber-900' },
          { label: 'Certifications', value: activities.filter(a => a.category === 'certification').length, icon: <ShieldCheck className="w-4 h-4 text-blue-600" />, bg: 'bg-blue-50 text-blue-900' },
          { label: 'Competitions & Sports', value: activities.filter(a => a.category === 'competition' || a.category === 'sports').length, icon: <Award className="w-4 h-4 text-purple-600" />, bg: 'bg-purple-50 text-purple-900' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500">{item.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{item.value}</p>
            </div>
            <div className={`p-2.5 rounded-xl ${item.bg}`}>
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Activities Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activities.map((act) => (
          <div
            key={act.id}
            className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                  {categoryIcons[act.category] || <Award className="w-5 h-5 text-gray-500" />}
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 capitalize">
                  {act.category}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-gray-900 text-base leading-snug">{act.title}</h3>
                {act.organizer && (
                  <p className="text-xs font-medium text-indigo-600 mt-0.5">{act.organizer}</p>
                )}
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">{act.description}</p>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>{formatDate(act.date)}</span>
              {act.certificate_url && (
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Achievement Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Add Achievement</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Title / Event Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Smart India Hackathon 2024 Winner"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as ActivityCategory)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none capitalize"
                  >
                    {['hackathon', 'competition', 'certification', 'workshop', 'sports', 'seminar', 'project', 'volunteering'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Issuing Body / Organizer</label>
                <input
                  type="text"
                  placeholder="e.g. Ministry of Education / AWS / IEEE"
                  value={organizer}
                  onChange={e => setOrganizer(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="Details of your accomplishment..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="p-3 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-xs text-gray-500 hover:bg-gray-50 cursor-pointer">
                <Upload className="w-5 h-5 text-gray-400 mb-1" />
                <span>Upload Certificate / Proof (PDF/JPG)</span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
                >
                  Save Achievement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
