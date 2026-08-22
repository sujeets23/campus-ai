import { useState, useEffect } from 'react'
import {
  Briefcase, Plus, Building2, MapPin, DollarSign, Calendar,
  Trash2, Edit2, X, CheckCircle2, Filter, Search, Save, Check
} from 'lucide-react'
import { placementService } from '@/services/placementService'
import { MOCK_COMPANIES } from '@/lib/mockData'
import type { Placement } from '@/types'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'

export function Jobs() {
  const toast = useToast()
  const [jobs, setJobs] = useState<Placement[]>([])
  const [filterType, setFilterType] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  // Modals
  const [showAddModal, setShowAddModal] = useState(false)
  const [editTarget, setEditTarget] = useState<Placement | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Placement | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    companyName: 'Google Cloud India',
    companyType: 'Product-Based',
    packageCtc: '18.5',
    location: 'Bengaluru / Hybrid',
    minCgpa: '7.5',
    deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    description: '',
  })

  // Edit Form State
  const [editForm, setEditForm] = useState({
    role: '',
    packageLpa: 10,
    location: '',
    minCgpa: 7.0,
    deadline: '',
    description: '',
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const data = await placementService.getPlacements()
      setJobs(data)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.companyName) {
      toast.error('Title and Company Name are required')
      return
    }

    setIsSubmitting(true)
    try {
      await placementService.createPlacement({
        company_name: formData.companyName,
        role: formData.title,
        package_lpa: parseFloat(formData.packageCtc) || 12.0,
        minimum_cgpa: parseFloat(formData.minCgpa) || 7.0,
        maximum_backlogs: 0,
        location: formData.location,
        work_mode: 'hybrid',
        description: formData.description,
        application_deadline: formData.deadline,
        required_skills: ['Software Engineering', 'System Design'],
        company_type: formData.companyType,
      })

      toast.success('Job Drive Published', `"${formData.title}" published across Student portals.`)
      setShowAddModal(false)
      setFormData({
        title: '',
        companyName: 'Google Cloud India',
        companyType: 'Product-Based',
        packageCtc: '18.5',
        location: 'Bengaluru / Hybrid',
        minCgpa: '7.5',
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        description: '',
      })
      await loadData()
    } catch (err: any) {
      toast.error('Failed to create job opening', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenEdit = (job: Placement) => {
    setEditTarget(job)
    setEditForm({
      role: job.role || job.title || '',
      packageLpa: job.package_lpa || 10,
      location: job.location || '',
      minCgpa: job.eligibility_criteria?.min_cgpa || 7.0,
      deadline: job.application_deadline ? job.application_deadline.slice(0, 10) : '',
      description: job.description || '',
    })
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editTarget) return

    setIsSubmitting(true)
    try {
      await placementService.updatePlacement(editTarget.id, {
        role: editForm.role,
        package_lpa: editForm.packageLpa,
        package_ctc: `${editForm.packageLpa} LPA`,
        location: editForm.location,
        description: editForm.description,
        application_deadline: editForm.deadline,
      })

      toast.success('Changes Saved', `Updated job opening for ${editForm.role}.`)
      setEditTarget(null)
      await loadData()
    } catch (err: any) {
      toast.error('Failed to save changes', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    setIsSubmitting(true)
    try {
      await placementService.deletePlacement(deleteTarget.id)
      toast.success('Opening Removed', 'Job drive deleted.')
      setDeleteTarget(null)
      await loadData()
    } catch (err: any) {
      toast.error('Delete failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const filteredJobs = jobs.filter((j) => {
    // Filter by type
    if (filterType !== 'all') {
      const industry = j.company?.industry?.toLowerCase() || ''
      if (filterType === 'product' && !industry.includes('product') && !['google', 'microsoft', 'amazon', 'adobe'].some(c => j.company?.name.toLowerCase().includes(c))) {
        return false
      }
      if (filterType === 'service' && !industry.includes('service') && !['tcs', 'infosys', 'wipro', 'cognizant', 'accenture'].some(c => j.company?.name.toLowerCase().includes(c))) {
        return false
      }
      if (filterType === 'fintech' && !industry.includes('fintech') && !['goldman', 'morgan', 'jpmorgan'].some(c => j.company?.name.toLowerCase().includes(c))) {
        return false
      }
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      return (
        j.role.toLowerCase().includes(q) ||
        (j.company?.name && j.company.name.toLowerCase().includes(q)) ||
        (j.location && j.location.toLowerCase().includes(q))
      )
    }

    return true
  })

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Campus Recruitment & Job Drives
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Configure recruitment openings, branch eligibility, CGPA cutoffs, and compensation packages.
          </p>
        </div>

        <Button onClick={() => setShowAddModal(true)} leftIcon={<Plus className="w-4 h-4" />}>
          Post Job Vacancy
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by role, company name, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] transition-colors shadow-sm"
          />
        </div>

        {/* Dropdown Filter */}
        <div className="w-full sm:w-60">
          <Select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Company Types</option>
            <option value="product">Product-Based Companies</option>
            <option value="service">Service-Based Companies</option>
            <option value="fintech">FinTech & Quantitative</option>
            <option value="consulting">Management & Consulting</option>
          </Select>
        </div>
      </div>

      {/* Jobs Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filteredJobs.map((job) => (
          <div
            key={job.id}
            className="bento-card p-6 space-y-4 hover:border-[var(--border-strong)] transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="mono-pill text-xs font-bold font-mono">
                    {job.company?.name || 'Recruiter'}
                  </span>
                  <h3 className="text-base font-bold text-[var(--text-primary)] mt-1.5">{job.role || job.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{job.location}</p>
                </div>

                <div className="text-right">
                  <span className="text-lg font-bold font-mono text-[var(--text-primary)] block">
                    {job.package_ctc || `${job.package_lpa} LPA`}
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">Cost to Company</span>
                </div>
              </div>

              <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] text-xs font-mono space-y-1">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Min CGPA:</span>
                  <span className="font-bold text-[var(--text-primary)]">{job.eligibility_criteria?.min_cgpa || '7.0'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Eligible Branches:</span>
                  <span className="font-bold text-[var(--text-primary)]">CSE, ECE, IT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Deadline:</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {job.application_deadline ? formatDate(job.application_deadline) : 'Rolling'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                Work Mode: {job.work_mode?.toUpperCase() || 'HYBRID'}
              </span>

              <div className="flex items-center gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => handleOpenEdit(job)} leftIcon={<Edit2 className="w-3.5 h-3.5" />}>
                  Edit
                </Button>
                <button
                  onClick={() => setDeleteTarget(job)}
                  className="p-2 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                  title="Delete Drive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE JOB VACANCY MODAL */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Post Campus Job Vacancy"
        subtitle="Publish role to eligible student cohorts"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-left">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Role Title"
              required
              placeholder="e.g. Member Technical Staff (MTS 1)"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
            <Input
              label="Hiring Company Name"
              required
              placeholder="e.g. Google India"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Company Category"
              value={formData.companyType}
              onChange={(e) => setFormData({ ...formData, companyType: e.target.value })}
            >
              <option value="Product-Based">Product-Based</option>
              <option value="Service-Based">Service-Based</option>
              <option value="FinTech">FinTech</option>
              <option value="Consulting">Consulting</option>
            </Select>

            <Input
              label="CTC Package (LPA)"
              type="number"
              step="0.1"
              required
              value={formData.packageCtc}
              onChange={(e) => setFormData({ ...formData, packageCtc: e.target.value })}
            />

            <Input
              label="Minimum CGPA Cutoff"
              type="number"
              step="0.1"
              required
              value={formData.minCgpa}
              onChange={(e) => setFormData({ ...formData, minCgpa: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Office Location / Work Mode"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />

            <Input
              label="Application Deadline"
              type="date"
              required
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            />
          </div>

          <Textarea
            label="Job Description & Hiring Stages"
            rows={3}
            required
            placeholder="Online coding assessment, technical interviews, eligibility branches, and requirements..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              Publish Opening
            </Button>
          </div>
        </form>
      </Modal>

      {/* EDIT JOB VACANCY MODAL WITH CLEAR SAVE CHANGES BUTTON */}
      <Modal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        title={`Edit Opening: ${editTarget?.role}`}
        subtitle={`Company: ${editTarget?.company?.name}`}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 text-left">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Role Title"
              required
              value={editForm.role}
              onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
            />
            <Input
              label="CTC (LPA)"
              type="number"
              step="0.1"
              required
              value={editForm.packageLpa}
              onChange={(e) => setEditForm({ ...editForm, packageLpa: parseFloat(e.target.value) || 10 })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Location"
              required
              value={editForm.location}
              onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
            />
            <Input
              label="Application Deadline"
              type="date"
              required
              value={editForm.deadline}
              onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })}
            />
          </div>

          <Textarea
            label="Description"
            rows={3}
            value={editForm.description}
            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting} leftIcon={<Save className="w-3.5 h-3.5" />}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION DIALOG */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Job Drive"
        message={`Are you sure you want to delete ${deleteTarget?.role} at ${deleteTarget?.company?.name}?`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        isLoading={isSubmitting}
      />
    </div>
  )
}
