import { useState, useEffect } from 'react'
import { Calendar, Plus, MapPin, Clock, Users, X, CheckCircle2, Trash2 } from 'lucide-react'
import { eventService } from '@/services/eventService'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Event, DeletedItemRecord } from '@/types'

export function FacultyEvents() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('events')
  const [events, setEvents] = useState<Event[]>([])
  const [deletedEvents, setDeletedEvents] = useState<DeletedItemRecord[]>([])
  const [showModal, setShowModal] = useState(false)
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false)
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null)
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
      const [activeList, delList] = await Promise.all([
        eventService.getEvents(),
        eventService.getDeletedEvents(),
      ])
      setEvents(activeList)
      setDeletedEvents(delList)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenPublish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.venue) {
      toast.error('Title and Venue are required')
      return
    }
    setIsPublishConfirmOpen(true)
  }

  const handleCommitCreate = async () => {
    setIsSubmitting(true)
    try {
      const created = await eventService.createEvent(formData)
      toast.success('Event Published', `"${created.title}" is now published across Student and Campus portals.`)
      setIsPublishConfirmOpen(false)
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

  const handleSoftDelete = async () => {
    if (!eventToDelete) return
    setIsSubmitting(true)
    try {
      await eventService.softDeleteEvent(eventToDelete.id)
      toast.success('Event Moved to Trash', 'Record moved to Recently Deleted tab.')
      setEventToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestore = async (id: string) => {
    await eventService.restoreEvent(id)
    toast.success('Event Restored', 'Record restored to active roster.')
    await loadData()
  }

  const handlePermanentDelete = async (id: string) => {
    await eventService.permanentDeleteEvent(id)
    toast.success('Event Erased', 'Record permanently removed.')
    await loadData()
  }

  const tabs = [
    { id: 'events', label: 'Faculty Sanctioned Events', count: events.length },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedEvents.length > 0 ? String(deletedEvents.length) : undefined,
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-500" />
            Faculty Events & Seminars
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Organize guest lectures, hackathons, and departmental symposiums.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowModal(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Host Event / Seminar
        </Button>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full p-12 text-center text-xs text-[var(--text-muted)] bento-card">
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="col-span-full p-12 text-center bento-card space-y-2">
              <p className="text-sm font-semibold text-[var(--text-primary)]">No events hosted yet</p>
              <p className="text-xs text-[var(--text-secondary)]">Click "Host Event / Seminar" to organize a new event.</p>
            </div>
          ) : (
            events.map((evt) => (
              <div key={evt.id} className="bento-card p-5 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="mono-pill text-[10px] uppercase font-bold">{evt.category}</span>
                    <span className="mono-pill text-[10px] font-mono">{evt.capacity || 100} Seats</span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">{evt.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{evt.description}</p>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span className="font-mono">{formatDate(evt.event_date)} · {evt.event_time}</span>
                  <Button variant="danger" size="sm" onClick={() => setEventToDelete(evt)} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>
                    Remove
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Events"
          items={deletedEvents}
          onRestore={handleRestore}
          onPermanentDelete={handlePermanentDelete}
          isLoading={isLoading}
        />
      )}

      {/* Host Event Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Host Departmental Event / Seminar"
        subtitle="Publish institutional event across campus boards"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublish} className="space-y-4">
          <Input
            label="Event Title"
            required
            placeholder="e.g. Next-Gen Distributed Computing Summit"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="academic">Academic / Seminar</option>
              <option value="hackathon">Hackathon</option>
              <option value="workshop">Technical Workshop</option>
              <option value="guest_lecture">Guest Keynote</option>
            </Select>
            <Input
              label="Venue"
              required
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Date"
              type="date"
              required
              value={formData.event_date}
              onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
            />
            <Input
              label="Time"
              required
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
            label="Agenda & Description"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Review & Publish
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ActionConfirmModal
        isOpen={isPublishConfirmOpen}
        onClose={() => setIsPublishConfirmOpen(false)}
        onConfirm={handleCommitCreate}
        title="Publish Departmental Event"
        message={`Are you sure you want to publish "${formData.title}"? It will immediately be available to students for registrations.`}
        confirmText="Publish Event"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft-Delete Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Event"
        message={`Are you sure you want to move "${eventToDelete?.title}" to trash?`}
        confirmText="Move to Trash"
        variant="danger"
        isLoading={isSubmitting}
      />
    </div>
  )
}
