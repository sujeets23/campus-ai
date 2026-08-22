import { useState } from 'react'
import { Calendar, Plus, MapPin, Users, Clock, Trash2 } from 'lucide-react'
import { MOCK_EVENTS } from '@/lib/mockData'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { Event } from '@/types'

export function AdminEvents() {
  const toast = useToast()
  const [events, setEvents] = useState<Event[]>(MOCK_EVENTS)
  const [modalOpen, setModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Hackathon',
    venue: '',
    organizer: 'Campus AI Technical Council',
    event_date: '',
    event_time: '10:00 AM',
    capacity: 150,
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setTimeout(() => {
      const newEvt: Event = {
        id: `evt-${Date.now()}`,
        ...formData,
        created_at: new Date().toISOString(),
      }
      setEvents([newEvt, ...events])
      toast.success('Event Created', `"${formData.title}" is now open for registrations.`)
      setModalOpen(false)
      setIsSubmitting(false)
    }, 300)
  }

  const columns: Column<Event>[] = [
    {
      key: 'title',
      header: 'Event & Category',
      sortable: true,
      render: (r) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="mono-pill text-[10px] uppercase font-bold">{r.category}</span>
            <span className="font-bold text-[var(--text-primary)]">{r.title}</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] line-clamp-1">{r.description}</p>
        </div>
      ),
    },
    {
      key: 'venue',
      header: 'Venue & Organizer',
      render: (r) => (
        <div className="text-xs">
          <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[var(--text-muted)]" />
            <span>{r.venue}</span>
          </div>
          <div className="text-[10px] text-[var(--text-muted)] mt-0.5">{r.organizer}</div>
        </div>
      ),
    },
    {
      key: 'event_date',
      header: 'Date & Time',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs">
          {new Date(r.event_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })} · {r.event_time}
        </span>
      ),
    },
    {
      key: 'capacity',
      header: 'Capacity',
      render: (r) => <span className="font-mono text-xs">{r.capacity || 100} Seats</span>,
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Campus Events & Hackathons
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Sanction and manage campus-wide symposiums, coding competitions, and guest keynotes.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Sanction Event
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={events}
        searchKey="title"
        searchPlaceholder="Search events..."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sanction Campus Event"
        subtitle="Create public campus event with seat capacities"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Event Title"
            required
            placeholder="e.g. National Hackathon 2025"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Category"
              required
              placeholder="e.g. Hackathon, Cultural, Workshop"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
            <Input
              label="Venue / Auditorium"
              required
              placeholder="Main Auditorium, Block C"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Event Date"
              type="date"
              required
              value={formData.event_date}
              onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
            />
            <Input
              label="Time"
              required
              placeholder="10:00 AM"
              value={formData.event_time}
              onChange={(e) => setFormData({ ...formData, event_time: e.target.value })}
            />
            <Input
              label="Capacity"
              type="number"
              required
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 50 })}
            />
          </div>

          <Textarea
            label="Description & Agenda"
            required
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              Publish Event
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
