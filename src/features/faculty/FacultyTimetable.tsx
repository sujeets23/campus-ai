import { useState } from 'react'
import { Calendar, Clock, MapPin, BookOpen, Users } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

export function FacultyTimetable() {
  const [selectedDay, setSelectedDay] = useState(1) // 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri

  const days = [
    { id: 1, label: 'Monday' },
    { id: 2, label: 'Tuesday' },
    { id: 3, label: 'Wednesday' },
    { id: 4, label: 'Thursday' },
    { id: 5, label: 'Friday' },
  ]

  const schedule: Record<number, any[]> = {
    1: [
      { time: '10:00 AM - 11:00 AM', code: 'CS601', title: 'Distributed Systems', section: 'Sec A', room: 'Room 402, Block C', type: 'theory' },
      { time: '02:00 PM - 04:00 PM', code: 'CS603L', title: 'Advanced Cloud Lab', section: 'Sec A', room: 'Cloud Lab 2', type: 'lab' },
    ],
    2: [
      { time: '11:15 AM - 12:15 PM', code: 'CS602', title: 'Compiler Design', section: 'Sec B', room: 'Room 301, Block B', type: 'theory' },
    ],
    3: [
      { time: '10:00 AM - 11:00 AM', code: 'CS601', title: 'Distributed Systems', section: 'Sec A', room: 'Room 402, Block C', type: 'theory' },
      { time: '01:00 PM - 02:00 PM', code: 'CS602', title: 'Compiler Design', section: 'Sec B', room: 'Room 301, Block B', type: 'theory' },
    ],
    4: [
      { time: '09:00 AM - 10:00 AM', code: 'CS602', title: 'Compiler Design', section: 'Sec B', room: 'Room 301, Block B', type: 'theory' },
      { time: '02:00 PM - 04:00 PM', code: 'CS603L', title: 'Advanced Cloud Lab', section: 'Sec B', room: 'Cloud Lab 2', type: 'lab' },
    ],
    5: [
      { time: '11:15 AM - 12:15 PM', code: 'CS601', title: 'Distributed Systems', section: 'Sec A', room: 'Room 402, Block C', type: 'theory' },
    ],
  }

  const currentSlots = schedule[selectedDay] || []

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Faculty Teaching Timetable & Room Schedule
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Weekly schedule of assigned lectures, tutorials, and laboratory sessions across academic blocks.
        </p>
      </div>

      {/* Day Selector */}
      <div className="flex gap-2 border-b border-[var(--border-subtle)] pb-2 overflow-x-auto no-scrollbar">
        {days.map((d) => (
          <button
            key={d.id}
            onClick={() => setSelectedDay(d.id)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              selectedDay === d.id
                ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-muted)]'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Slots List */}
      <div className="space-y-3">
        {currentSlots.length === 0 ? (
          <div className="bento-card p-12 text-center text-xs text-[var(--text-muted)]">
            No teaching sessions scheduled on this day.
          </div>
        ) : (
          currentSlots.map((slot, idx) => (
            <Card key={idx} hover className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="solid">{slot.code}</Badge>
                  <span className="mono-pill text-[10px] uppercase font-bold">{slot.type}</span>
                  <span className="mono-pill text-[10px] font-bold">{slot.section}</span>
                </div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{slot.title}</h3>
                <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)] pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span className="font-mono">{slot.time}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span>{slot.room}</span>
                  </span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
