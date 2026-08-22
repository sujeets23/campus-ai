import { useState, useEffect } from 'react'
import { Calendar, Plus, MapPin, Users, Clock, Trash2, RotateCcw } from 'lucide-react'
import { eventService } from '@/services/eventService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Event, DeletedItemRecord } from '@/types'

export function AdminEvents() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('active')
  const [events, setEvents] = useState<Event[]>([])
  const [deletedEvents, setDeletedEvents] = useState<DeletedItemRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Modal & Confirmation states
  const [modalOpen, setModalOpen] = useState(false)
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false)
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Hackathon',
    venue: 'Main Auditorium, Block C',
    organizer: 'Campus AI Technical Council',
    event_date: '',
    event_time: '10:00 AM',
    capacity: 150,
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
    if (!formData.title || !formData.event_date || !formData.venue) {
      toast.error('Missing Fields', 'Please complete required fields.')
      return
    }
    setIsPublishConfirmOpen(true)
  }

  const handleCommitPublish = async () => {
    setIsSubmitting(true)
    try {
      await eventService.createEvent(formData)
      toast.success('Event Sanctioned', `"${formData.title}" is now published.`)
      setIsPublishConfirmOpen(false)
      setModalOpen(false)
      setFormData({
        title: '',
        description: '',
        category: 'Hackathon',
        venue: 'Main Auditorium, Block C',
        organizer: 'Campus AI Technical Council',
        event_date: '',
        event_time: '10:00 AM',
        capacity: 150,
      })
      await loadData()
    } catch (err: any) {
      toast.error('Publish Failed', err.message)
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

  const handleRestoreEvent = async (id: string) => {
    await eventService.restoreEvent(id)
    toast.success('Event Restored', 'Restored to active roster.')
    await loadData()
  }

  const handlePermanentDeleteEvent = async (id: string) => {
    await eventService.permanentDeleteEvent(id)
    toast.success('Event Erased', 'Record permanently removed.')
    await loadData()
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
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <Button
          variant="danger"
          size="sm"
          onClick={() => setEventToDelete(r)}
          leftIcon={<Trash2 className="w-3.5 h-3.5" />}
        >
          Remove
        </Button>
      ),
    },
  ]

  const tabItems = [
    { id: 'active', label: 'Active Sanctioned Events', count: events.length },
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

      <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'active' && (
        <DataTable
          columns={columns}
          data={events}
          searchKey="title"
          searchPlaceholder="Search events..."
        />
      )}

      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Events"
          items={deletedEvents}
          onRestore={handleRestoreEvent}
          onPermanentDelete={handlePermanentDeleteEvent}
          isLoading={isLoading}
        />
      )}

      {/* Sanction Event Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sanction Campus Event"
        subtitle="Create public campus event with seat capacities"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublish} className="space-y-4">
          <Input
            label="Event Title"
            required
            placeholder="e.g. National Hackathon 2026"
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
            <Button type="submit" size="sm">
              Review & Sanction
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ActionConfirmModal
        isOpen={isPublishConfirmOpen}
        onClose={() => setIsPublishConfirmOpen(false)}
        onConfirm={handleCommitPublish}
        title="Sanction & Publish Event"
        message={`Are you sure you want to sanction "${formData.title}"? Once sanctioned, it will be visible to all campus users.`}
        confirmText="Publish Event"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft Delete Modal */}
      <ActionConfirmModal
        isOpen={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Campus Event"
        message={`Are you sure you want to remove "${eventToDelete?.title}"?`}
        confirmText="Move to Trash"
        variant="danger"
        subtext="You can restore this record at any time from the Recently Deleted tab."
        isLoading={isSubmitting}
      />
    </div>
  )
}
