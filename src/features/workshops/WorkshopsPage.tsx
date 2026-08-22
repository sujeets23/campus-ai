import { useState, useEffect } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { formatDate, formatTime } from '@/lib/utils'
import {
  Wrench,
  MapPin,
  Clock,
  CheckCircle2,
  Search,
  Plus,
  Trash2,
  Users,
} from 'lucide-react'
import { workshopService } from '@/services/workshopService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { Workshop, DeletedItemRecord } from '@/types'

export function WorkshopsPage() {
  const { user } = useAuth()
  const role = user?.profile?.role || 'student'
  const isStaff = role === 'faculty' || role === 'admin' || role === 'placement_officer'
  const isStudent = role === 'student'
  const studentId = user?.student?.id ?? 'student-1'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('workshops')
  const [workshops, setWorkshops] = useState<Workshop[]>([])
  const [deletedWorkshops, setDeletedWorkshops] = useState<DeletedItemRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')

  // Modals & confirmation
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isConfirmPublishOpen, setIsConfirmPublishOpen] = useState(false)
  const [workshopToDelete, setWorkshopToDelete] = useState<Workshop | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [newTitle, setNewTitle] = useState('')
  const [newSpeaker, setNewSpeaker] = useState('')
  const [newVenue, setNewVenue] = useState('Seminar Hall 1, Block A')
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('10:00 AM')
  const [newCapacity, setNewCapacity] = useState('60')
  const [newDescription, setNewDescription] = useState('')

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [activeList, delList] = await Promise.all([
        workshopService.getWorkshops(studentId),
        workshopService.getDeletedWorkshops(),
      ])
      setWorkshops(activeList)
      setDeletedWorkshops(delList)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [studentId])

  const toggleRegister = async (w: Workshop) => {
    if (w.is_registered) {
      await workshopService.cancelRegistration(w.id, studentId)
      toast.success('Registration Cancelled', `You withdrew from "${w.title}".`)
    } else {
      const res = await workshopService.registerForWorkshop(w.id, studentId)
      if (res.success) {
        toast.success('Registration Confirmed', `You are registered for "${w.title}"!`)
      } else {
        toast.error('Registration Failed', res.error)
      }
    }
    await loadData()
  }

  const handleOpenPublishConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newSpeaker || !newDate || !newVenue) {
      toast.error('Missing fields', 'Please fill in all required workshop details.')
      return
    }
    setIsConfirmPublishOpen(true)
  }

  const handleCommitPublish = async () => {
    setIsSubmitting(true)
    try {
      await workshopService.createWorkshop({
        title: newTitle,
        speaker: newSpeaker,
        venue: newVenue,
        workshop_date: newDate,
        workshop_time: newTime,
        capacity: Number(newCapacity) || 60,
        description: newDescription,
        created_by: user?.profile?.id,
      })

      toast.success('Workshop Scheduled', `"${newTitle}" is now open for registration.`)
      setIsConfirmPublishOpen(false)
      setIsCreateModalOpen(false)
      setNewTitle('')
      setNewSpeaker('')
      setNewDate('')
      setNewDescription('')
      await loadData()
    } catch (err: any) {
      toast.error('Failed to create workshop', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!workshopToDelete) return
    setIsSubmitting(true)
    try {
      await workshopService.softDeleteWorkshop(workshopToDelete.id, user?.profile?.id)
      toast.success('Workshop Moved to Trash', 'Moved to Recently Deleted tab.')
      setWorkshopToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestore = async (id: string) => {
    await workshopService.restoreWorkshop(id)
    toast.success('Workshop Restored', 'Restored to active listings.')
    await loadData()
  }

  const handlePermanentDelete = async (id: string) => {
    await workshopService.permanentDeleteWorkshop(id)
    toast.success('Workshop Erased', 'Permanently deleted from database.')
    await loadData()
  }

  const filteredWorkshops = workshops.filter(
    (w) =>
      w.title.toLowerCase().includes(search.toLowerCase()) ||
      w.speaker.toLowerCase().includes(search.toLowerCase()) ||
      w.description.toLowerCase().includes(search.toLowerCase())
  )

  const tabItems = [
    { id: 'workshops', label: 'Technical Workshops & Bootcamps', count: workshops.length },
    ...(isStaff
      ? [
          {
            id: 'trash',
            label: 'Recently Deleted',
            badge: deletedWorkshops.length > 0 ? String(deletedWorkshops.length) : undefined,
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
            <Wrench className="w-6 h-6 text-indigo-500" />
            Technical Workshops & Masterclasses
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Hands-on technical bootcamps, industry tooling sessions, and certification workshops.
          </p>
        </div>

        {isStaff && (
          <Button
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Schedule Workshop
          </Button>
        )}
      </div>

      {isStaff && <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />}

      {activeTab === 'workshops' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
            <Input
              placeholder="Search workshops by topic, speaker, or tech stack..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)] bento-card">
              Loading workshops...
            </div>
          ) : filteredWorkshops.length === 0 ? (
            <div className="p-12 text-center bento-card space-y-2">
              <p className="text-sm font-semibold text-[var(--text-primary)]">No workshops found</p>
              <p className="text-xs text-[var(--text-secondary)]">Check back soon for new technical bootcamps.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWorkshops.map((w) => (
                <div
                  key={w.id}
                  className="bento-card p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Badge variant="solid">MASTERCLASS</Badge>
                      <span className="mono-pill text-[10px] font-mono">{w.total_seats} Seats</span>
                    </div>

                    <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">{w.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed">{w.description}</p>

                    <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span className="font-semibold text-[var(--text-primary)]">{w.speaker}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono">
                        <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>{formatDate(w.workshop_date)} · {w.workshop_time}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono">
                        <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>{w.venue}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] gap-2">
                    {isStudent ? (
                      <Button
                        variant={w.is_registered ? 'secondary' : 'primary'}
                        size="sm"
                        onClick={() => toggleRegister(w)}
                        leftIcon={w.is_registered ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : undefined}
                        className="w-full"
                      >
                        {w.is_registered ? 'Registered (Cancel)' : 'Register For Workshop'}
                      </Button>
                    ) : (
                      <>
                        <span className="text-xs text-[var(--text-muted)] font-mono">
                          {w.registered_seats} Enrolled
                        </span>
                        {isStaff && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setWorkshopToDelete(w)}
                            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                          >
                            Remove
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

      {activeTab === 'trash' && isStaff && (
        <RecentlyDeletedView
          moduleName="Workshops"
          items={deletedWorkshops}
          onRestore={handleRestore}
          onPermanentDelete={handlePermanentDelete}
          isLoading={isLoading}
        />
      )}

      {/* Schedule Workshop Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Schedule Technical Workshop"
        subtitle="Publish practical workshop session"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublishConfirm} className="space-y-4">
          <Input
            label="Workshop Title"
            required
            placeholder="e.g. Microservices with Kubernetes & Istio Service Mesh"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Speaker / Instructor"
              required
              placeholder="e.g. Dr. Alex Mercer, Cloud Architect"
              value={newSpeaker}
              onChange={(e) => setNewSpeaker(e.target.value)}
            />
            <Input
              label="Venue"
              required
              value={newVenue}
              onChange={(e) => setNewVenue(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Date"
              type="date"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
            />
            <Input
              label="Time"
              required
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
            />
            <Input
              label="Capacity"
              type="number"
              required
              value={newCapacity}
              onChange={(e) => setNewCapacity(e.target.value)}
            />
          </div>

          <Textarea
            label="Course Outline & Prerequisites"
            required
            rows={3}
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Review & Schedule
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ActionConfirmModal
        isOpen={isConfirmPublishOpen}
        onClose={() => setIsConfirmPublishOpen(false)}
        onConfirm={handleCommitPublish}
        title="Confirm Workshop Publication"
        message={`Are you sure you want to schedule "${newTitle}" with ${newSpeaker}?`}
        confirmText="Schedule Workshop"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft-Delete Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(workshopToDelete)}
        onClose={() => setWorkshopToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Workshop"
        message={`Are you sure you want to remove "${workshopToDelete?.title}"?`}
        confirmText="Move to Trash"
        variant="danger"
        isLoading={isSubmitting}
      />
    </div>
  )
}
