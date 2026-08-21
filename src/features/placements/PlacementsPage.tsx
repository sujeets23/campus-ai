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
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-600" />
            Campus Placements & Corporate Drives
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {isOfficerOrAdmin
              ? 'Manage corporate recruitment drives, CTC packages, eligibility, and candidate resumes'
              : 'Explore verified drives, check CGPA eligibility, and submit your resume directly to recruiters'}
          </p>
        </div>

        {isOfficerOrAdmin && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Post New Drive
          </button>
        )}
      </div>

      {/* Overview Card for Students */}
      {isStudent && (
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10 text-indigo-200 border border-white/10">
              Training & Placement Cell
            </span>
            <h2 className="text-xl font-bold pt-1">Your Eligibility Profile</h2>
            <p className="text-xs text-indigo-200">
              Registered CGPA: <span className="text-white font-bold">{studentCgpa}</span> · Active Backlogs:{' '}
              <span className="text-emerald-400 font-bold">0</span> · CSE Department
            </p>
          </div>

          <div className="flex gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center min-w-[90px] border border-white/10">
              <p className="text-2xl font-bold">
                {placements.filter((p) => p.is_eligible).length}
              </p>
              <p className="text-[11px] text-indigo-200">Eligible Drives</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center min-w-[90px] border border-white/10">
              <p className="text-2xl font-bold">
                {placements.filter((p) => p.is_applied).length}
              </p>
              <p className="text-[11px] text-indigo-200">Applications</p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-full sm:w-auto">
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
              className={`flex-1 sm:flex-none px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles, skills, companies..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-sm">
                      {placement.company?.name.slice(0, 2).toUpperCase() || 'CP'}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-base">{placement.role}</h3>
                      <p className="text-xs font-semibold text-gray-500">{placement.company?.name}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-extrabold text-emerald-600">
                      ₹{placement.package_lpa} LPA
                    </span>
                    <span className="block text-[10px] text-gray-400 capitalize">
                      {placement.work_mode}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                  {placement.description}
                </p>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {placement.required_skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-gray-100 text-gray-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Criteria Card */}
                <div className="p-3 bg-gray-50 rounded-xl space-y-1 text-xs border border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Min CGPA Required:</span>
                    <span className="font-bold text-gray-800">
                      {placement.eligibility_criteria.min_cgpa}
                    </span>
                  </div>
                  {isStudent && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Your Eligibility:</span>
                      {isEligible ? (
                        <span className="text-emerald-600 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
                        </span>
                      ) : (
                        <span className="text-rose-600 font-semibold flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> Below Min CGPA
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[11px] text-gray-500">
                  Deadline:{' '}
                  <span className="font-medium text-gray-700">
                    {formatDate(placement.application_deadline)}
                  </span>
                </span>

                {isStudent ? (
                  <button
                    onClick={() => handleApplyClick(placement)}
                    disabled={!isEligible && !isApplied}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isApplied
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200'
                        : !isEligible
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                    }`}
                  >
                    {isApplied
                      ? `Applied (${placement.application_status || 'Under Review'}) · Withdraw?`
                      : 'Apply with Resume'}
                  </button>
                ) : (
                  <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-200">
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
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Apply for Placement</h3>
                <p className="text-xs text-gray-500">
                  {applyingPlacement.role} · {applyingPlacement.company?.name}
                </p>
              </div>
              <button
                onClick={() => setApplyingPlacement(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmApplication} className="space-y-4 text-sm">
              <div className="bg-indigo-50/60 border border-indigo-100 p-3 rounded-xl space-y-1 text-xs text-indigo-900">
                <p className="font-semibold">Package: ₹{applyingPlacement.package_lpa} LPA</p>
                <p>Location: {applyingPlacement.location} ({applyingPlacement.work_mode})</p>
              </div>

              {/* Resume File Dropzone */}
              <div>
                <label className="block font-medium text-gray-700 mb-1.5">
                  Upload Resume / CV (PDF or DOCX) *
                </label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-indigo-400 transition-all cursor-pointer relative bg-gray-50/50">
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
                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                          <Check className="w-5 h-5" />
                        </div>
                        <p className="font-semibold text-gray-800 text-xs">{resumeFile.name}</p>
                        <p className="text-[11px] text-gray-400">
                          {(resumeFile.size / 1024 / 1024).toFixed(2)} MB · Ready to upload
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                          <UploadCloud className="w-5 h-5" />
                        </div>
                        <p className="font-semibold text-gray-700 text-xs">
                          Click to browse or drag resume here
                        </p>
                        <p className="text-[11px] text-gray-400">PDF, DOCX up to 10MB</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Alternative Resume Link */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Or provide portfolio / resume link:
                </label>
                <input
                  type="url"
                  value={resumeUrlInput}
                  onChange={(e) => setResumeUrlInput(e.target.value)}
                  placeholder="https://drive.google.com/... or https://portfolio.dev"
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setApplyingPlacement(null)}
                  className="px-4 py-2 border rounded-xl text-gray-600 hover:bg-gray-50 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploadingResume || applyMutation.isPending || (!resumeFile && !resumeUrlInput)}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm"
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
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Post New Campus Drive</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDrive} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g. Uber Technologies"
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-1">Role Title *</label>
                  <input
                    type="text"
                    required
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="e.g. Backend SDE-1"
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Package (LPA) *</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={newPackage}
                    onChange={(e) => setNewPackage(e.target.value)}
                    placeholder="18.5"
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-1">Min CGPA *</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    required
                    value={newMinCgpa}
                    onChange={(e) => setNewMinCgpa(e.target.value)}
                    placeholder="7.5"
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-1">Max Backlogs</label>
                  <input
                    type="number"
                    min="0"
                    value={newMaxBacklogs}
                    onChange={(e) => setNewMaxBacklogs(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Bangalore / Hyderabad"
                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-1">Work Mode</label>
                  <select
                    value={newWorkMode}
                    onChange={(e) => setNewWorkMode(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                    <option value="remote">Remote</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={newSkills}
                  onChange={(e) => setNewSkills(e.target.value)}
                  placeholder="Python, React, PostgreSQL, Docker"
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Application Deadline *</label>
                <input
                  type="datetime-local"
                  required
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Job Description</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Overview of the role, responsibilities, and interview process rounds..."
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border rounded-xl text-gray-600 hover:bg-gray-50 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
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
