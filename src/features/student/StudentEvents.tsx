import { useState, useEffect } from 'react'
import {
  Calendar, MapPin, Clock, Users, CheckCircle2,
  Sparkles, ArrowRight, X, AlertCircle, Award, Check
} from 'lucide-react'
import { eventService, type EventRegistrationData } from '@/services/eventService'
import { useAuth } from '@/features/auth/AuthContext'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { Event } from '@/types'

export function StudentEvents() {
  const { user } = useAuth()
  const studentId = user?.student?.id || 'student-1'
  const toast = useToast()

  const [events, setEvents] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Registration Modal State
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [confirmedReg, setConfirmedReg] = useState<EventRegistrationData | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [regForm, setRegForm] = useState({
    studentName: user?.profile?.name || 'Firdaus Khan',
    rollNo: user?.student?.roll_no || 'CS2022001',
    email: user?.profile?.email || 'firdaus.student@campusai.demo',
    department: 'Computer Science & Engineering',
    semester: user?.student?.current_semester || 6,
    phone: user?.profile?.phone || '+91 98765 43210',
    specialRequirements: '',
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const data = await eventService.getEvents(studentId)
      setEvents(data)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [studentId])

  const handleOpenRegister = (evt: Event) => {
    if (evt.is_registered) {
      toast.info('Already Registered', `You have already signed up for "${evt.title}".`)
      return
    }
    setSelectedEvent(evt)
  }

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedEvent) return

    if (!regForm.studentName || !regForm.rollNo || !regForm.email || !regForm.phone) {
      toast.error('Missing Information', 'Please fill in all mandatory contact fields.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await eventService.registerForEventDetailed({
        eventId: selectedEvent.id,
        studentId,
        studentName: regForm.studentName,
        rollNo: regForm.rollNo,
        email: regForm.email,
        department: regForm.department,
        semester: Number(regForm.semester),
        phone: regForm.phone,
        specialRequirements: regForm.specialRequirements,
      })

      if (res.success && res.registration) {
        setConfirmedReg(res.registration)
        toast.success('Registration Confirmed', `You are registered for "${selectedEvent.title}"!`)
        await loadData()
      } else {
        toast.error('Registration Failed', res.error || 'Duplicate or invalid submission.')
      }
    } catch (err: any) {
      toast.error('Registration Error', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancelRegistration = async (evt: Event) => {
    await eventService.cancelRegistration(evt.id, studentId)
    toast.success('Registration Cancelled', `You are no longer enrolled in ${evt.title}.`)
    await loadData()
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Campus Events & Technical Symposiums
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Hackathons, research symposiums, industry keynotes, and cultural fests with formal registration.
          </p>
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {events.map((evt) => {
          const isRegistered = evt.is_registered
          return (
            <div
              key={evt.id}
              className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="mono-pill text-[10px] uppercase font-bold">
                    {evt.category || 'Symposium'}
                  </span>
                  {isRegistered ? (
                    <span className="mono-pill text-[10px] bg-emerald-500/10 text-emerald-500 font-bold border-emerald-500/30">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
                    </span>
                  ) : (
                    <span className="mono-pill text-[10px] text-[var(--text-muted)] font-mono">
                      Capacity: {evt.capacity || 100}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-[var(--text-primary)]">{evt.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{evt.description}</p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                  <div className="flex items-center gap-1.5 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span>{formatDate(evt.event_date || new Date().toISOString())}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span className="truncate">{evt.venue}</span>
                  </div>
                </div>

                {isRegistered ? (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      onClick={() => handleCancelRegistration(evt)}
                    >
                      Withdraw Registration
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => handleOpenRegister(evt)}
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Register for Event
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* EVENT REGISTRATION MODAL */}
      <Modal
        isOpen={!!selectedEvent && !confirmedReg}
        onClose={() => setSelectedEvent(null)}
        title={`Register: ${selectedEvent?.title}`}
        subtitle={`Venue: ${selectedEvent?.venue} · Date: ${selectedEvent ? formatDate(selectedEvent.event_date) : ''}`}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmitRegistration} className="space-y-4 text-left">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Full Name"
              required
              value={regForm.studentName}
              onChange={(e) => setRegForm({ ...regForm, studentName: e.target.value })}
            />
            <Input
              label="Roll Number"
              required
              value={regForm.rollNo}
              onChange={(e) => setRegForm({ ...regForm, rollNo: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Institutional Email"
              type="email"
              required
              value={regForm.email}
              onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
            />
            <Input
              label="Contact Phone"
              required
              value={regForm.phone}
              onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Academic Department"
              required
              value={regForm.department}
              onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
            />
            <Input
              label="Current Semester"
              type="number"
              required
              value={regForm.semester}
              onChange={(e) => setRegForm({ ...regForm, semester: parseInt(e.target.value) || 6 })}
            />
          </div>

          <Textarea
            label="Special Requirements / Team Member Notes (Optional)"
            rows={2}
            placeholder="Dietary requirements, team affiliations, or hardware lab access requirements..."
            value={regForm.specialRequirements}
            onChange={(e) => setRegForm({ ...regForm, specialRequirements: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setSelectedEvent(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting} leftIcon={<Check className="w-3.5 h-3.5" />}>
              Confirm Registration
            </Button>
          </div>
        </form>
      </Modal>

      {/* REGISTRATION CONFIRMATION BADGE MODAL */}
      <Modal
        isOpen={!!confirmedReg}
        onClose={() => {
          setConfirmedReg(null)
          setSelectedEvent(null)
        }}
        title="Event Registration Confirmed!"
        subtitle="Your seat has been reserved"
        maxWidth="md"
      >
        {confirmedReg && (
          <div className="space-y-4 text-center py-2">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-[var(--text-primary)]">Pass Issued Successfully</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Registration Reference: <span className="font-mono font-bold">{confirmedReg.id}</span>
              </p>
            </div>

            <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] text-xs text-left space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Participant:</span>
                <span className="font-bold text-[var(--text-primary)]">{confirmedReg.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Roll No:</span>
                <span className="font-bold text-[var(--text-primary)]">{confirmedReg.rollNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Department:</span>
                <span className="font-bold text-[var(--text-primary)]">{confirmedReg.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Contact:</span>
                <span className="font-bold text-[var(--text-primary)]">{confirmedReg.phone}</span>
              </div>
            </div>

            <Button
              className="w-full"
              onClick={() => {
                setConfirmedReg(null)
                setSelectedEvent(null)
              }}
            >
              Done
            </Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
