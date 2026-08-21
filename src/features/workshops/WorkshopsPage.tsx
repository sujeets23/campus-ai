import { useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { formatDate, formatTime } from '@/lib/utils'
import {
  Wrench,
  MapPin,
  Clock,
  CheckCircle2,
  Search,
  ArrowRight,
  Plus,
  X,
  Loader2,
} from 'lucide-react'
import {
  useWorkshops,
  useRegisterWorkshop,
  useCancelWorkshopRegistration,
  useCreateWorkshop,
} from '@/hooks/useCampusData'

export function WorkshopsPage() {
  const { user } = useAuth()
  const role = user?.profile?.role || 'student'
  const isStaff = role === 'faculty' || role === 'admin' || role === 'placement_officer'
  const isStudent = role === 'student'
  const studentId = user?.student?.id ?? 'student-1'

  const { data: workshops = [] } = useWorkshops(studentId)
  const registerMutation = useRegisterWorkshop()
  const cancelMutation = useCancelWorkshopRegistration()
  const createMutation = useCreateWorkshop()

  const [search, setSearch] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // Creation State
  const [newTitle, setNewTitle] = useState('')
  const [newSpeaker, setNewSpeaker] = useState('')
  const [newVenue, setNewVenue] = useState('Seminar Hall 1')
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('10:00')
  const [newCapacity, setNewCapacity] = useState('60')
  const [newDescription, setNewDescription] = useState('')

  const toggleRegister = async (id: string, isRegistered?: boolean) => {
    if (isRegistered) {
      await cancelMutation.mutateAsync({ workshopId: id, studentId })
    } else {
      await registerMutation.mutateAsync({ workshopId: id, studentId })
    }
  }

  const handleCreateWorkshop = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newSpeaker || !newDate || !newVenue) return

    await createMutation.mutateAsync({
      title: newTitle,
      speaker: newSpeaker,
      venue: newVenue,
      workshop_date: newDate,
      workshop_time: newTime,
      capacity: Number(newCapacity) || 50,
      description: newDescription,
    })

    setIsCreateModalOpen(false)
    setNewTitle('')
    setNewSpeaker('')
    setNewDate('')
    setNewDescription('')
  }

  const filteredWorkshops = workshops.filter(
    (w) =>
      w.title.toLowerCase().includes(search.toLowerCase()) ||
      w.speaker.toLowerCase().includes(search.toLowerCase()) ||
      w.topic.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Wrench className="w-6 h-6 text-indigo-600" />
            Skill-Building Workshops & Masterclasses
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Interactive hands-on technical bootcamps, industry sessions, and career masterclasses
          </p>
        </div>

        {isStaff && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Host Workshop
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search workshops, speakers, topics..."
          className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Workshops list */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredWorkshops.map((workshop) => {
          const isReg = workshop.is_registered
          const seatsLeft = workshop.total_seats - workshop.registered_seats
          const percentFull = Math.round((workshop.registered_seats / workshop.total_seats) * 100)

          return (
            <div
              key={workshop.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {workshop.duration_hours}h Masterclass
                  </span>
                  {isReg && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Enrolled
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-gray-900 text-lg leading-snug">{workshop.title}</h3>
                  <p className="text-xs text-indigo-600 font-medium mt-1">Topic: {workshop.topic}</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      {workshop.speaker
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900">{workshop.speaker}</p>
                      <p className="text-[11px] text-gray-500 line-clamp-1">
                        {workshop.speaker_bio || 'Industry Expert & Lead Instructor'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-gray-700">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      {formatDate(workshop.workshop_date)} @ {formatTime(workshop.workshop_time)}
                    </span>
                    <span className="flex items-center gap-1 text-gray-700">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      {workshop.venue}
                    </span>
                  </div>

                  {/* Seat progress */}
                  <div className="pt-2">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-gray-500">Seats Capacity</span>
                      <span className="font-medium text-gray-800">
                        {workshop.registered_seats}/{workshop.total_seats} ({seatsLeft} left)
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          percentFull > 85
                            ? 'bg-rose-500'
                            : percentFull > 60
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${percentFull}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                {isStudent ? (
                  <button
                    onClick={() => toggleRegister(workshop.id, isReg)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                      isReg
                        ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200'
                        : seatsLeft === 0
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                    }`}
                    disabled={!isReg && seatsLeft === 0}
                  >
                    {isReg ? (
                      'Cancel Enrollment'
                    ) : seatsLeft === 0 ? (
                      'Seats Full'
                    ) : (
                      <>
                        <span>Reserve Seat</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                ) : (
                  <div className="text-center py-1 bg-gray-50 rounded-lg text-xs text-gray-500">
                    Staff Managed Workshop
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* CREATE WORKSHOP MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Host Skill Workshop</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWorkshop} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Workshop Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Production Microservices with Docker & Kubernetes"
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Speaker / Mentor *</label>
                  <input
                    type="text"
                    required
                    value={newSpeaker}
                    onChange={(e) => setNewSpeaker(e.target.value)}
                    placeholder="e.g. Dr. Ramesh Kumar"
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-1">Max Capacity</label>
                  <input
                    type="number"
                    min="10"
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Venue *</label>
                <input
                  type="text"
                  required
                  value={newVenue}
                  onChange={(e) => setNewVenue(e.target.value)}
                  placeholder="e.g. Seminar Hall 2 / AI Compute Lab"
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Overview & Curriculum</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Key takeaways, prerequisites, tools installed, and live demo breakdown..."
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border rounded-xl text-gray-600 hover:bg-gray-50 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  {createMutation.isPending ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Publishing...</>
                  ) : (
                    'Publish Workshop'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
