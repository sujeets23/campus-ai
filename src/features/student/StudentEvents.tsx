import { useState } from 'react'
import { Calendar, MapPin, Clock, Users, CheckCircle2 } from 'lucide-react'
import { MOCK_EVENTS, MOCK_WORKSHOPS } from '@/lib/mockData'
import { formatDate } from '@/lib/utils'

export function StudentEvents() {
  const [activeTab, setActiveTab] = useState<'events' | 'workshops'>('events')
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set(['event-1']))

  const toggleRegister = (id: string) => {
    setRegisteredIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Campus Events & Workshops</h1>
          <p className="text-xs text-slate-500 mt-1">Hackathons, technical symposiums, guest lectures, and cultural events</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-200/70 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('events')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'events' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Events ({MOCK_EVENTS.length})
          </button>
          <button
            onClick={() => setActiveTab('workshops')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'workshops' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Workshops ({MOCK_WORKSHOPS.length})
          </button>
        </div>
      </div>

      {activeTab === 'events' ? (
        <div className="grid md:grid-cols-2 gap-4">
          {MOCK_EVENTS.map((evt) => {
            const isRegistered = registeredIds.has(evt.id)
            return (
              <div key={evt.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                      {evt.event_type}
                    </span>
                    {isRegistered && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Registered
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{evt.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{evt.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDate(evt.start_date || evt.event_date || new Date().toISOString())}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{evt.venue}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleRegister(evt.id)}
                    className={`w-full py-2 text-xs font-bold rounded-xl transition-all ${
                      isRegistered
                        ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20'
                    }`}
                  >
                    {isRegistered ? 'Cancel Registration' : 'Register for Event'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {MOCK_WORKSHOPS.map((ws) => {
            const isRegistered = registeredIds.has(ws.id)
            return (
              <div key={ws.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                      Technical Workshop
                    </span>
                    {isRegistered && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Registered
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{ws.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{ws.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDate(ws.start_date || ws.workshop_date || new Date().toISOString())}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>{ws.instructor || ws.speaker}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleRegister(ws.id)}
                    className={`w-full py-2 text-xs font-bold rounded-xl transition-all ${
                      isRegistered
                        ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20'
                    }`}
                  >
                    {isRegistered ? 'Withdraw Registration' : 'Enroll in Workshop'}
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
