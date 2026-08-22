import { useState } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { formatDate } from '@/lib/utils'
import {
  Briefcase,
  CheckCircle2,
  XCircle,
  Search,
  Plus,
  X,
  Loader2,
  FileText,
  UploadCloud,
  Check,
} from 'lucide-react'
import {
  usePlacements,
  useApplyPlacement,
  useWithdrawPlacement,
  useCreatePlacement,
} from '@/hooks/useCampusData'
import { storageService } from '@/services/storageService'
import type { Placement } from '@/types'

export function PlacementsPage() {
  const { user } = useAuth()
  const role = user?.profile?.role || 'student'
  const isOfficerOrAdmin = role === 'placement_officer' || role === 'admin'
  const isStudent = role === 'student'

  const student = user?.student
  const studentId = student?.id ?? 'student-1'
  const studentCgpa = student?.cgpa ?? 8.52

  const { data: placements = [] } = usePlacements(studentCgpa, studentId)
  const applyMutation = useApplyPlacement()
  const withdrawMutation = useWithdrawPlacement()
  const createMutation = useCreatePlacement()

  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'applied' | 'eligible'>('all')

  // Student Apply Modal State
  const [applyingPlacement, setApplyingPlacement] = useState<Placement | null>(null)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeUrlInput, setResumeUrlInput] = useState('')
  const [isUploadingResume, setIsUploadingResume] = useState(false)

  // Officer Create Drive Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newCompany, setNewCompany] = useState('')
  const [newRole, setNewRole] = useState('')
  const [newPackage, setNewPackage] = useState('18.0')
  const [newMinCgpa, setNewMinCgpa] = useState('7.0')
  const [newMaxBacklogs, setNewMaxBacklogs] = useState('0')
  const [newLocation, setNewLocation] = useState('Bangalore')
  const [newWorkMode, setNewWorkMode] = useState('hybrid')
  const [newSkills, setNewSkills] = useState('Python, Data Structures, System Design')
  const [newDeadline, setNewDeadline] = useState('')
  const [newDescription, setNewDescription] = useState('')

  const handleApplyClick = (placement: Placement) => {
    if (placement.is_applied) {
      withdrawMutation.mutate({ placementId: placement.id, studentId })
    } else {
      setApplyingPlacement(placement)
      setResumeFile(null)
      setResumeUrlInput('')
    }
  }

  const handleConfirmApplication = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!applyingPlacement) return

    setIsUploadingResume(true)
    let finalResumeUrl = resumeUrlInput.trim()

    if (resumeFile) {
      const uploadedUrl = await storageService.uploadFile(
        'placement-documents',
        `resumes/${studentId}-${Date.now()}-${resumeFile.name}`,
        resumeFile
      )
      if (uploadedUrl) {
        finalResumeUrl = uploadedUrl
      }
    }

    await applyMutation.mutateAsync({
      placementId: applyingPlacement.id,
      studentId,
      resumeUrl: finalResumeUrl || undefined,
    })

    setIsUploadingResume(false)
    setApplyingPlacement(null)
  }

  const handleCreateDrive = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCompany || !newRole || !newDeadline) return

    const skillsArray = newSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    await createMutation.mutateAsync({
      company_name: newCompany,
      role: newRole,
      package_lpa: Number(newPackage) || 12.0,
      minimum_cgpa: Number(newMinCgpa) || 6.0,
      maximum_backlogs: Number(newMaxBacklogs) || 0,
      location: newLocation,
      work_mode: newWorkMode,
      description: newDescription,
      application_deadline: new Date(newDeadline).toISOString(),
      required_skills: skillsArray,
    })

    setIsCreateModalOpen(false)
    setNewCompany('')
    setNewRole('')
    setNewPackage('18.0')
    setNewMinCgpa('7.0')
    setNewMaxBacklogs('0')
    setNewDeadline('')
    setNewDescription('')
  }

  const filteredPlacements = placements.filter((p) => {
    const matchesSearch =
      p.company?.name.toLowerCase().includes(search.toLowerCase()) ||
      p.role.toLowerCase().includes(search.toLowerCase()) ||
      p.required_skills.some((s) => s.toLowerCase().includes(search.toLowerCase()))

    if (activeTab === 'applied') return matchesSearch && p.is_applied
    if (activeTab === 'eligible') return matchesSearch && p.is_eligible
    return matchesSearch
  })

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Briefcase className="w-6 h-6" />
            Campus Placements & Corporate Drives
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {isOfficerOrAdmin
              ? 'Manage corporate recruitment drives, CTC packages, eligibility, and candidate resumes'
              : 'Explore verified drives, check CGPA eligibility, and submit your resume directly to recruiters'}
          </p>
        </div>

        {isOfficerOrAdmin && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="mono-btn-primary"
          >
            <Plus className="w-4 h-4" />
            Post New Drive
          </button>
        )}
      </div>

      {/* Overview Card for Students */}
      {isStudent && (
        <div className="bento-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="mono-pill text-xs">
              <span className="green-dot" />
              Training & Placement Cell
            </span>
            <h2 className="text-xl font-bold text-[var(--text-primary)] pt-1">Your Eligibility Profile</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Registered CGPA: <span className="text-[var(--text-primary)] font-bold font-mono">{studentCgpa}</span> · Active Backlogs:{' '}
              <span className="text-[var(--text-primary)] font-bold font-mono">0</span> · CSE Department
            </p>
          </div>

          <div className="flex gap-3">
            <div className="bg-[var(--bg-card-muted)] rounded-2xl p-3 text-center min-w-[90px] border border-[var(--border-subtle)]">
              <p className="text-2xl font-bold font-mono text-[var(--text-primary)]">
                {placements.filter((p) => p.is_eligible).length}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">Eligible Drives</p>
            </div>
            <div className="bg-[var(--bg-card-muted)] rounded-2xl p-3 text-center min-w-[90px] border border-[var(--border-subtle)]">
              <p className="text-2xl font-bold font-mono text-[var(--text-primary)]">
                {placements.filter((p) => p.is_applied).length}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">Applications</p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
        <div className="flex gap-1.5 bg-[var(--bg-card-muted)] p-1.5 rounded-2xl border border-[var(--border-subtle)] w-full sm:w-auto">
          {[
            { id: 'all', label: 'All Openings' },
            ...(isStudent
              ? [
                  { id: 'eligible', label: 'Eligible for You' },
                  { id: 'applied', label: 'My Applications' },
                ]
              : []),
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 sm:flex-none px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles, skills, companies..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-[var(--border-strong)] rounded-xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
          />
        </div>
      </div>

      {/* Placement List */}
      <div className="grid md:grid-cols-2 gap-6">
        {filteredPlacements.map((placement) => {
          const isEligible = isStudent ? placement.is_eligible : true
          const isApplied = placement.is_applied

          return (
            <div
              key={placement.id}
              className="bento-card p-6 flex flex-col justify-between space-y-4 hover:border-[var(--border-strong)] transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] flex items-center justify-center font-bold text-[var(--text-primary)] text-sm">
                      {placement.company?.name.slice(0, 2).toUpperCase() || 'CP'}
                    </div>
                    <div>
                      <h3 className="font-bold text-[var(--text-primary)] text-base">{placement.role}</h3>
                      <p className="text-xs font-semibold text-[var(--text-secondary)]">{placement.company?.name}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="mono-pill text-xs font-bold font-mono">
                      ₹{placement.package_lpa} LPA
                    </span>
                    <span className="block text-[10px] text-[var(--text-muted)] capitalize font-mono mt-1">
                      {placement.work_mode}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                  {placement.description}
                </p>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {placement.required_skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="mono-pill text-[10px]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Criteria Card */}
                <div className="p-3 bg-[var(--bg-card-muted)] rounded-2xl space-y-1 text-xs border border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Min CGPA Required:</span>
                    <span className="font-bold font-mono text-[var(--text-primary)]">
                      {placement.eligibility_criteria.min_cgpa}
                    </span>
                  </div>
                  {isStudent && (
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-secondary)]">Your Eligibility:</span>
                      {isEligible ? (
                        <span className="text-[var(--text-primary)] font-semibold flex items-center gap-1 font-mono">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)] font-semibold flex items-center gap-1 font-mono">
                          <XCircle className="w-3.5 h-3.5" /> Below Min CGPA
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-[11px] text-[var(--text-muted)] font-mono">
                  Deadline:{' '}
                  <span className="font-medium text-[var(--text-primary)]">
                    {formatDate(placement.application_deadline)}
                  </span>
                </span>

                {isStudent ? (
                  <button
                    onClick={() => handleApplyClick(placement)}
                    disabled={!isEligible && !isApplied}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isApplied
                        ? 'mono-btn-secondary hover:text-red-500'
                        : !isEligible
                        ? 'bg-[var(--bg-card-muted)] text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-subtle)]'
                        : 'mono-btn-primary'
                    }`}
                  >
                    {isApplied
                      ? `Applied (${placement.application_status || 'Under Review'}) · Withdraw?`
                      : 'Apply with Resume'}
                  </button>
                ) : (
                  <span className="mono-pill text-xs">
                    Active Drive
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* STUDENT RESUME UPLOAD & APPLICATION MODAL */}
      {applyingPlacement && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-card)] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[var(--border-strong)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">Apply for Placement</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {applyingPlacement.role} · {applyingPlacement.company?.name}
                </p>
              </div>
              <button
                onClick={() => setApplyingPlacement(null)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmApplication} className="space-y-4 text-xs">
              <div className="bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] p-3.5 rounded-2xl space-y-1 text-xs text-[var(--text-secondary)]">
                <p className="font-bold text-[var(--text-primary)] font-mono">Package: ₹{applyingPlacement.package_lpa} LPA</p>
                <p>Location: {applyingPlacement.location} ({applyingPlacement.work_mode})</p>
              </div>

              {/* Resume File Dropzone */}
              <div>
                <label className="block font-bold text-[var(--text-primary)] mb-1.5">
                  Upload Resume / CV (PDF or DOCX) *
                </label>
                <div className="border-2 border-dashed border-[var(--border-strong)] rounded-2xl p-4 text-center hover:border-[var(--text-primary)] transition-all cursor-pointer relative bg-[var(--bg-canvas)]">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => {
                      if (e.target.files?.[0]) setResumeFile(e.target.files[0])
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    {resumeFile ? (
                      <>
                        <div className="w-10 h-10 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
                          <Check className="w-5 h-5" />
                        </div>
                        <p className="font-bold text-[var(--text-primary)] text-xs">{resumeFile.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)] font-mono">
                          {(resumeFile.size / 1024 / 1024).toFixed(2)} MB · Ready to upload
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-2xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] flex items-center justify-center">
                          <UploadCloud className="w-5 h-5" />
                        </div>
                        <p className="font-bold text-[var(--text-primary)] text-xs">
                          Click to browse or drag resume here
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] font-mono">PDF, DOCX up to 10MB</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Alternative Resume Link */}
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Or provide portfolio / resume link:
                </label>
                <input
                  type="url"
                  value={resumeUrlInput}
                  onChange={(e) => setResumeUrlInput(e.target.value)}
                  placeholder="https://drive.google.com/... or https://portfolio.dev"
                  className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none text-xs"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setApplyingPlacement(null)}
                  className="px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploadingResume || applyMutation.isPending || (!resumeFile && !resumeUrlInput)}
                  className="mono-btn-primary py-2 px-5 text-xs"
                >
                  {isUploadingResume || applyMutation.isPending ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Submitting...</>
                  ) : (
                    <>
                      <FileText className="w-3.5 h-3.5" />
                      Submit Application
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OFFICER / ADMIN CREATE DRIVE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-card)] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-[var(--border-strong)] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">Post New Campus Drive</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDrive} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g. Uber Technologies"
                    className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1">Role Title *</label>
                  <input
                    type="text"
                    required
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="e.g. Backend SDE-1"
                    className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1">Package (LPA) *</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={newPackage}
                    onChange={(e) => setNewPackage(e.target.value)}
                    placeholder="18.5"
                    className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1">Min CGPA *</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    required
                    value={newMinCgpa}
                    onChange={(e) => setNewMinCgpa(e.target.value)}
                    placeholder="7.5"
                    className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1">Max Backlogs</label>
                  <input
                    type="number"
                    min="0"
                    value={newMaxBacklogs}
                    onChange={(e) => setNewMaxBacklogs(e.target.value)}
                    className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1">Location</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Bangalore / Hyderabad"
                    className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1">Work Mode</label>
                  <select
                    value={newWorkMode}
                    onChange={(e) => setNewWorkMode(e.target.value)}
                    className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                    <option value="remote">Remote</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[var(--text-primary)] mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={newSkills}
                  onChange={(e) => setNewSkills(e.target.value)}
                  placeholder="Python, React, PostgreSQL, Docker"
                  className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[var(--text-primary)] mb-1">Application Deadline *</label>
                <input
                  type="datetime-local"
                  required
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[var(--text-primary)] mb-1">Job Description</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Overview of the role, responsibilities, and interview process rounds..."
                  className="w-full p-2.5 border border-[var(--border-strong)] rounded-2xl bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="mono-btn-primary py-2 px-5 text-xs"
                >
                  {createMutation.isPending ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Publishing...</>
                  ) : (
                    'Publish Placement Drive'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
