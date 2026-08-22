import { useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { getInitials } from '@/lib/utils'
import {
  Mail, Phone, Building2, Briefcase, Award, Calendar,
  CheckCircle2, Edit2, Camera, Save, X, MapPin
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

const PLACEMENT_PROFILE_KEY = 'campusai_placement_profile_custom'

export function PlacementProfile() {
  const { user } = useAuth()
  const toast = useToast()
  const profile = user?.profile

  const [editModalOpen, setEditModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [profileData, setProfileData] = useState(() => {
    try {
      const saved = localStorage.getItem(PLACEMENT_PROFILE_KEY)
      if (saved) return JSON.parse(saved)
    } catch {}
    return {
      name: profile?.name || 'Officer Arsh',
      email: profile?.email || 'arsh.placement@campusai.demo',
      phone: profile?.phone || '+91 98765 43213',
      employeeId: 'PLO-ARSH',
      designation: 'Head of Corporate Relations & Placements',
      department: 'Corporate Resource Center (CRC)',
      officeLocation: 'Room 102, Placement Cell, Administrative Block',
      bio: 'Leading corporate outreach, recruiter relations, campus recruitment drives, and student soft skills workshops for batch of 2026.',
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
      localStorage.setItem(PLACEMENT_PROFILE_KEY, JSON.stringify(formState))
      toast.success('Profile Updated', 'Placement officer credentials saved.')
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
    department,
    officeLocation,
    bio,
    avatarUrl,
  } = profileData

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Placement Officer Profile
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Corporate resource center credentials, recruiter liaison details, and contact directory.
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
                <CheckCircle2 className="w-3 h-3" /> Placement Authority
              </span>
            </div>
            <p className="text-xs font-mono font-bold text-[var(--text-primary)]">Employee ID: {employeeId}</p>
            <p className="text-xs text-[var(--text-secondary)]">{designation} · {department}</p>
          </div>
        </div>

        {/* Bio */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
          <span className="text-[10px] uppercase font-mono text-[var(--text-muted)] block">Role Overview & Objectives</span>
          <p className="text-xs text-[var(--text-primary)] leading-relaxed">{bio}</p>
        </div>

        {/* Corporate Cell Details */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">Administrative Center</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] text-[var(--text-muted)] block font-medium">Department</span>
              <p className="text-sm font-bold text-[var(--text-primary)]">{department}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] text-[var(--text-muted)] block font-medium">Designation</span>
              <p className="text-sm font-bold text-[var(--text-primary)]">Placement Head</p>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] text-[var(--text-muted)] block font-medium">Office Location</span>
              <p className="text-sm font-bold text-[var(--text-primary)]">{officeLocation}</p>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">Communications</h3>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-[var(--text-muted)] block">Official Email</span>
                <span className="font-semibold text-[var(--text-primary)] truncate block font-mono">{email}</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                <Phone className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-[var(--text-muted)] block">Direct Phone</span>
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
        title="Edit Placement Officer Profile"
        subtitle="Update corporate liaison information"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4 text-left">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Full Name"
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
              label="Designation / Title"
              required
              value={formState.designation}
              onChange={(e) => setFormState({ ...formState, designation: e.target.value })}
            />
            <Input
              label="Placement Office Location"
              required
              value={formState.officeLocation}
              onChange={(e) => setFormState({ ...formState, officeLocation: e.target.value })}
            />
          </div>

          <Input
            label="Profile Picture URL (Optional)"
            placeholder="https://images.unsplash.com/... or image URL"
            value={formState.avatarUrl}
            onChange={(e) => setFormState({ ...formState, avatarUrl: e.target.value })}
          />

          <Textarea
            label="Bio & Responsibilities"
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
