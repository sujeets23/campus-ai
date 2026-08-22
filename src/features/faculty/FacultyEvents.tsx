import { useState, useEffect } from 'react'
import { Calendar, Plus, MapPin, Clock, Users, X, CheckCircle2, Trash2 } from 'lucide-react'
import { eventService } from '@/services/eventService'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import type { Event } from '@/types'

export function FacultyEvents() {
  const toast = useToast()
  const [events, setEvents] = useState<Event[]>([])
  const [showModal, setShowModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'academic',
    venue: 'Auditorium Block A',
    event_date: new Date().toISOString().slice(0, 10),
    event_time: '10:00 AM',
    organizer: 'Department of Computer Science',
    capacity: 120,
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const data = await eventService.getEvents()
      setEvents(data)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.venue) {
      toast.error('Title and Venue are required')
      return
    }

    setIsSubmitting(true)
    try {
      const created = await eventService.createEvent(formData)
      toast.success('Event Published', `"${created.title}" is now published across Student and Campus portals.`)
      setShowModal(false)
      setFormData({
        title: '',
        description: '',
        category: 'academic',
        venue: 'Auditorium Block A',
        event_date: new Date().toISOString().slice(0, 10),
        event_time: '10:00 AM',
        organizer: 'Department of Computer Science',
        capacity: 120,
      })
      await loadData()
    } catch (err: any) {
      toast.error('Failed to create event', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Department Seminars & Symposiums
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Host guest lectures, research symposiums, and departmental technical fests with permanent campus broadcast.
          </p>
        </div>

        <Button onClick={() => setShowModal(true)} leftIcon={<Plus className="w-4 h-4" />}>
          Propose Event
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="mono-pill text-[10px] uppercase font-bold">
                  {evt.category || 'Symposium'}
                </span>
                <span className="mono-pill text-[10px] font-mono text-[var(--text-muted)]">
                  Capacity: {evt.capacity || 100}
                </span>
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{evt.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{evt.description}</p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)] font-mono">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>{formatDate(evt.event_date || new Date().toISOString())}</span>
              </div>
              <div className="flex items-center gap-1.5 font-sans">
                <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span className="truncate">{evt.venue}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE EVENT MODAL */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Propose Department Event"
        subtitle="Broadcast technical symposium or seminar to campus"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-left">
          <Input
            label="Event Title"
            required
            placeholder="e.g. Annual Cloud Systems & AI Research Symposium 2026"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Event Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="academic">Academic & Keynote</option>
              <option value="symposium">Research Symposium</option>
              <option value="hackathon">Hackathon</option>
              <option value="cultural">Department Fest</option>
            </Select>

            <Input
              label="Audience Capacity"
              type="number"
              required
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 100 })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Event Date"
              type="date"
              required
              value={formData.event_date}
              onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
            />
            <Input
              label="Start Time"
              required
              value={formData.event_time}
              onChange={(e) => setFormData({ ...formData, event_time: e.target.value })}
            />
          </div>

          <Input
            label="Venue / Campus Hall"
            required
            placeholder="e.g. Central Auditorium, Block A"
            value={formData.venue}
            onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
          />

          <Textarea
            label="Event Description & Keynote Details"
            rows={3}
            required
            placeholder="Topic overview, invited keynote speakers, eligibility, and agenda..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setShowModal(false)}>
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
