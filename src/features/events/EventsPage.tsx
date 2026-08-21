import { useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { formatDate, formatTime } from '@/lib/utils'
import { Calendar, MapPin, Users, CheckCircle2, Search, Sparkles } from 'lucide-react'
import { useEvents, useRegisterEvent, useCancelEventRegistration } from '@/hooks/useCampusData'

export function EventsPage() {
  const { user } = useAuth()
  const studentId = user?.student?.id ?? 'student-1'

  const { data: events = [] } = useEvents(studentId)
  const registerMutation = useRegisterEvent()
  const cancelMutation = useCancelEventRegistration()

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const categories = ['all', ...Array.from(new Set(events.map((e) => e.category)))]

  const toggleRegister = async (id: string, isRegistered?: boolean) => {
    if (isRegistered) {
      await cancelMutation.mutateAsync({ eventId: id, studentId })
    } else {
      await registerMutation.mutateAsync({ eventId: id, studentId })
    }
  }

  const filteredEvents = events.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.venue.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || e.category.toLowerCase() === selectedCategory.toLowerCase()
    return matchesSearch && matchesCategory
  })

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-600" />
            Campus Events
          </h1>
          <p className="text-sm text-gray-500 mt-1">Discover cultural, technical, and career events happening across campus</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events, organizers, venues..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="font-semibold text-gray-700">No events found</p>
          <p className="text-sm text-gray-400 mt-1">Try changing your search keywords or category filters</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const isReg = event.is_registered
            return (
              <div
                key={event.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                {/* Event banner header */}
                <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600 p-5 flex flex-col justify-between relative text-white">
                  <div className="flex items-center justify-between z-10">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-md">
                      {event.category}
                    </span>
                    {isReg && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500 text-white flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Registered
                      </span>
                    )}
                  </div>
                  <div className="z-10">
                    <span className="text-xs font-medium text-indigo-100">
                      Organized by {event.organizer}
                    </span>
                  </div>
                </div>

                {/* Event Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-bold text-gray-900 text-base line-clamp-1">{event.title}</h3>
                    <p className="text-sm text-gray-600 mt-2 line-clamp-3 leading-relaxed">
                      {event.description}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-gray-100 text-xs text-gray-600">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-gray-700">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                        {formatDate(event.event_date)} at {formatTime(event.event_time)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-gray-700">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        {event.venue}
                      </span>
                      <span className="flex items-center gap-1 text-gray-500">
                        <Users className="w-3.5 h-3.5" />
                        {event.registrations_count ?? 0} / {event.capacity} registered
                      </span>
                    </div>

                    {event.registration_deadline && (
                      <p className="text-[11px] text-amber-600 font-medium pt-1">
                        Deadline: {formatDate(event.registration_deadline)}
                      </p>
                    )}
                  </div>

                  {/* Register Button */}
                  <button
                    onClick={() => toggleRegister(event.id, isReg)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                      isReg
                        ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                    }`}
                  >
                    {isReg ? (
                      'Cancel Registration'
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Register Now
                      </>
                    )}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
