import { useState, useEffect } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { formatDate, formatTime } from '@/lib/utils'
import {
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  Search,
  Sparkles,
  Plus,
  Trash2,
  Clock,
} from 'lucide-react'
import { eventService } from '@/services/eventService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Event, DeletedItemRecord } from '@/types'

export function EventsPage() {
  const { user } = useAuth()
  const role = user?.profile?.role || 'student'
  const isStaff = role === 'faculty' || role === 'admin' || role === 'placement_officer'
  const isStudent = role === 'student'
  const studentId = user?.student?.id ?? 'student-1'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('events')
  const [events, setEvents] = useState<Event[]>([])
  const [deletedEvents, setDeletedEvents] = useState<DeletedItemRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  // Creation & Confirmation States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isConfirmPublishOpen, setIsConfirmPublishOpen] = useState(false)
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [newTitle, setNewTitle] = useState('')
  const [newOrganizer, setNewOrganizer] = useState(user?.profile?.name || 'Department Council')
  const [newCategory, setNewCategory] = useState('Technical')
  const [newVenue, setNewVenue] = useState('Main Auditorium, Block C')
  const [newEventDate, setNewEventDate] = useState('')
  const [newEventTime, setNewEventTime] = useState('10:00 AM')
  const [newCapacity, setNewCapacity] = useState('200')
  const [newDeadline, setNewDeadline] = useState('')
  const [newDescription, setNewDescription] = useState('')

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [activeList, delList] = await Promise.all([
        eventService.getEvents(studentId),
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
  }, [studentId])

  const categories = ['all', ...Array.from(new Set(events.map((e) => e.category)))]

  const toggleRegister = async (event: Event) => {
    if (event.is_registered) {
      await eventService.cancelRegistration(event.id, studentId)
      toast.success('Registration Cancelled', `You withdrew from ${event.title}.`)
    } else {
      const res = await eventService.registerForEvent(event.id, studentId)
      if (res.success) {
        toast.success('Registration Confirmed', `You are registered for ${event.title}!`)
      } else {
        toast.error('Registration Failed', res.error)
      }
    }
    await loadData()
  }

  const handleOpenPublishConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newEventDate || !newVenue) {
      toast.error('Missing required fields', 'Please fill in Title, Date, and Venue.')
      return
    }
    setIsConfirmPublishOpen(true)
  }

  const handleCommitCreateEvent = async () => {
    setIsSubmitting(true)
    try {
      await eventService.createEvent({
        title: newTitle,
        organizer: newOrganizer,
        category: newCategory,
        venue: newVenue,
        event_date: newEventDate,
        event_time: newEventTime,
        capacity: Number(newCapacity) || 100,
        registration_deadline: newDeadline ? new Date(newDeadline).toISOString() : undefined,
        description: newDescription,
        created_by: user?.profile?.id,
      })

      toast.success('Event Published', `"${newTitle}" is now live for student registrations.`)
      setIsConfirmPublishOpen(false)
      setIsCreateModalOpen(false)
      setNewTitle('')
      setNewEventDate('')
      setNewDescription('')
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
      await eventService.softDeleteEvent(eventToDelete.id, user?.profile?.id, user?.profile?.name)
      toast.success('Event Removed', 'Moved to Recently Deleted tab.')
      setEventToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestoreEvent = async (id: string) => {
    await eventService.restoreEvent(id)
    toast.success('Event Restored', 'Event has been restored to active listing.')
    await loadData()
  }

  const handlePermanentDeleteEvent = async (id: string) => {
    await eventService.permanentDeleteEvent(id)
    toast.success('Event Erased', 'Record permanently deleted from database.')
    await loadData()
  }

  const filteredEvents = events.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.venue.toLowerCase().includes(search.toLowerCase())
    const matchesCategory =
      selectedCategory === 'all' || e.category.toLowerCase() === selectedCategory.toLowerCase()
    return matchesSearch && matchesCategory
  })

  const tabItems = [
    { id: 'events', label: 'Active Events & Hackathons', count: events.length },
    ...(isStaff
      ? [
          {
            id: 'trash',
            label: 'Recently Deleted',
            badge: deletedEvents.length > 0 ? String(deletedEvents.length) : undefined,
          },
        ]
      : []),
  ]

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto text-left animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-500" />
            Campus Events & Festivals
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Discover cultural, technical, and institutional events happening across campus.
          </p>
        </div>

        {isStaff && (
          <Button
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Publish New Event
          </Button>
        )}
      </div>

      {isStaff && <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />}

      {/* ============================================================
          TAB 1: ACTIVE EVENTS
         ============================================================ */}
      {activeTab === 'events' && (
        <div className="space-y-6">
          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                placeholder="Search events by title, agenda, or venue..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                      : 'bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Events Grid */}
          {isLoading ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)] bento-card">
              Loading campus events...
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="p-12 text-center bento-card space-y-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)]">
                <Calendar className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">No events match your criteria</p>
              <p className="text-xs text-[var(--text-secondary)]">Check back soon for new campus festivals and symposiums.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="bento-card p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="mono-pill text-[10px] uppercase font-bold">{evt.category}</span>
                      <span className="mono-pill text-[10px] font-mono">{evt.capacity || 100} Seats</span>
                    </div>

                    <h3 className="text-base font-bold text-[var(--text-primary)] leading-tight">
                      {evt.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed">
                      {evt.description}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1.5 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>{formatDate(evt.event_date)} · {evt.event_time}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>{evt.venue}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span className="text-[11px] text-[var(--text-muted)]">Organized by {evt.organizer}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] gap-2">
                    {isStudent ? (
                      <Button
                        variant={evt.is_registered ? 'secondary' : 'primary'}
                        size="sm"
                        onClick={() => toggleRegister(evt)}
                        leftIcon={evt.is_registered ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : undefined}
                        className="w-full"
                      >
                        {evt.is_registered ? 'Registered (Cancel)' : 'Register Now'}
                      </Button>
                    ) : (
                      <>
                        <span className="text-xs text-[var(--text-muted)] font-mono">
                          {evt.registrations_count || 0} Registered
                        </span>
                        {isStaff && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setEventToDelete(evt)}
                            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                          >
                            Delete
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          TAB 2: RECYCLE BIN
         ============================================================ */}
      {activeTab === 'trash' && isStaff && (
        <RecentlyDeletedView
          moduleName="Events"
          items={deletedEvents}
          onRestore={handleRestoreEvent}
          onPermanentDelete={handlePermanentDeleteEvent}
          isLoading={isLoading}
        />
      )}

      {/* Create Event Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Sanction & Publish Campus Event"
        subtitle="Create campus-wide event with registration capacity"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublishConfirm} className="space-y-4">
          <Input
            label="Event Title"
            required
            placeholder="e.g. National Hackathon 2026"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Category"
              required
              placeholder="e.g. Technical, Cultural, Symposium"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <Input
              label="Venue / Auditorium"
              required
              placeholder="Main Auditorium, Block C"
              value={newVenue}
              onChange={(e) => setNewVenue(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Event Date"
              type="date"
              required
              value={newEventDate}
              onChange={(e) => setNewEventDate(e.target.value)}
            />
            <Input
              label="Event Time"
              required
              placeholder="10:00 AM"
              value={newEventTime}
              onChange={(e) => setNewEventTime(e.target.value)}
            />
            <Input
              label="Total Capacity"
              type="number"
              required
              value={newCapacity}
              onChange={(e) => setNewCapacity(e.target.value)}
            />
          </div>

          <Input
            label="Registration Deadline"
            type="date"
            value={newDeadline}
            onChange={(e) => setNewDeadline(e.target.value)}
          />

          <Textarea
            label="Description & Agenda"
            required
            rows={3}
            placeholder="Key highlights, problem statements, prizes, and schedule..."
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Review & Publish Event
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal Before Committing Publish */}
      <ActionConfirmModal
        isOpen={isConfirmPublishOpen}
        onClose={() => setIsConfirmPublishOpen(false)}
        onConfirm={handleCommitCreateEvent}
        title="Confirm Event Publication"
        message={`Are you sure you want to publish "${newTitle}"? Once published, it will immediately be visible to all relevant campus students and faculty for registration.`}
        confirmText="Confirm & Publish"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft-Delete Confirmation Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Campus Event"
        message={`Are you sure you want to remove "${eventToDelete?.title}"?`}
        confirmText="Move to Trash"
        variant="danger"
        subtext="You can restore this event at any time from the Recently Deleted tab."
        isLoading={isSubmitting}
      />
    </div>
  )
}
