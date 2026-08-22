import { useState, useEffect } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { getInitials } from '@/lib/utils'
import {
  Mail, Phone, School, BookOpen, Award, Calendar,
  CheckCircle2, Edit2, Camera, Save, X, MapPin
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

const FACULTY_PROFILE_KEY = 'campusai_faculty_profile_custom'

export function FacultyProfile() {
  const { user } = useAuth()
  const toast = useToast()
  const faculty = user?.faculty
  const profile = user?.profile

  const [editModalOpen, setEditModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [profileData, setProfileData] = useState(() => {
    try {
      const saved = localStorage.getItem(FACULTY_PROFILE_KEY)
      if (saved) return JSON.parse(saved)
    } catch {}
    return {
      name: profile?.name || 'Prof. Firdaus',
      email: profile?.email || 'firdaus.faculty@campusai.demo',
      phone: profile?.phone || '+91 99000 11002',
      employeeId: faculty?.employee_id || 'FAC-FIRD',
      designation: faculty?.designation || 'Professor & Senior Researcher',
      specialization: faculty?.specialization || 'Artificial Intelligence & Cloud Architecture',
      joiningDate: faculty?.joining_date || '2020-07-15',
      officeLocation: 'Room 412, Research Block C',
      bio: 'Leading research in Distributed Systems and Autonomous AI Agents. Course coordinator for CS601 and Cloud Infrastructure Lab.',
      avatarUrl: '',
    }
  })

  const [formState, setFormState] = useState(profileData)

  const handleOpenEdit = () => {
    setFormState(profileData)
    setEditModalOpen(true)
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      setProfileData(formState)
      localStorage.setItem(FACULTY_PROFILE_KEY, JSON.stringify(formState))
      toast.success('Profile Updated', 'Faculty credentials and contact information saved.')
      setEditModalOpen(false)
    } catch (err: any) {
      toast.error('Save failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const {
    name,
    email,
    phone,
    employeeId,
    designation,
    specialization,
    joiningDate,
    officeLocation,
    bio,
    avatarUrl,
  } = profileData

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Faculty Academic Profile
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Institutional appointment, instructional credentials, and department affiliation.
          </p>
        </div>

        <Button onClick={handleOpenEdit} leftIcon={<Edit2 className="w-3.5 h-3.5" />}>
          Edit Profile
        </Button>
      </div>

      <div className="bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-[var(--border-subtle)]">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={name}
              className="w-24 h-24 rounded-3xl object-cover border-2 border-[var(--border-strong)] shadow-md"
            />
          ) : (
            <div className="w-24 h-24 rounded-3xl bg-black text-white dark:bg-white dark:text-black font-extrabold text-3xl flex items-center justify-center shadow-lg">
              {getInitials(name)}
            </div>
          )}

          <div className="space-y-1.5 text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">{name}</h2>
              <span className="mono-pill text-xs">
                <CheckCircle2 className="w-3 h-3" /> Senior Faculty
              </span>
            </div>
            <p className="text-xs font-mono font-bold text-[var(--text-primary)]">Employee ID: {employeeId}</p>
            <p className="text-xs text-[var(--text-secondary)]">{designation} · Department of Computer Science & Engineering</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-card-muted)] text-[var(--text-primary)] border border-[var(--border-strong)]">
                Specialization: {specialization}
              </span>
            </div>
          </div>
        </div>

        {/* Bio & Academic Statement */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
          <span className="text-[10px] uppercase font-mono text-[var(--text-muted)] block">Academic Statement & Bio</span>
          <p className="text-xs text-[var(--text-primary)] leading-relaxed">{bio}</p>
        </div>

        {/* Academic Details */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">Institutional Standing</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] text-[var(--text-muted)] block font-medium">Department</span>
              <p className="text-sm font-bold text-[var(--text-primary)]">Computer Science & AI</p>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] text-[var(--text-muted)] block font-medium">Appointment Date</span>
              <p className="text-sm font-bold text-[var(--text-primary)] font-mono">{joiningDate}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] text-[var(--text-muted)] block font-medium">Office Chamber</span>
              <p className="text-sm font-bold text-[var(--text-primary)]">{officeLocation}</p>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">Faculty Communications</h3>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-[var(--text-muted)] block">Institutional Email</span>
                <span className="font-semibold text-[var(--text-primary)] truncate block font-mono">{email}</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                <Phone className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-[var(--text-muted)] block">Direct Extension</span>
                <span className="font-semibold text-[var(--text-primary)] truncate block font-mono">{phone}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* EDIT PROFILE MODAL */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Faculty Profile"
        subtitle="Update appointment details, office location, and contact info"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4 text-left">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Full Name & Salutation"
              required
              value={formState.name}
              onChange={(e) => setFormState({ ...formState, name: e.target.value })}
            />
            <Input
              label="Contact Phone"
              required
              value={formState.phone}
              onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Designation / Rank"
              required
              value={formState.designation}
              onChange={(e) => setFormState({ ...formState, designation: e.target.value })}
            />
            <Input
              label="Specialization Domain"
              required
              value={formState.specialization}
              onChange={(e) => setFormState({ ...formState, specialization: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Office Chamber / Room"
              required
              value={formState.officeLocation}
              onChange={(e) => setFormState({ ...formState, officeLocation: e.target.value })}
            />
            <Input
              label="Profile Picture URL (Optional)"
              placeholder="https://images.unsplash.com/... or image URL"
              value={formState.avatarUrl}
              onChange={(e) => setFormState({ ...formState, avatarUrl: e.target.value })}
            />
          </div>

          <Textarea
            label="Bio & Research Statement"
            rows={3}
            value={formState.bio}
            onChange={(e) => setFormState({ ...formState, bio: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting} leftIcon={<Save className="w-3.5 h-3.5" />}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
