import { useState, useEffect } from 'react'
import {
  FolderUp, Plus, FileText, Download, Trash2, Edit2,
  ExternalLink, Search, CheckCircle2, Eye, Check
} from 'lucide-react'
import { studyMaterialService } from '@/services/studyMaterialService'
import { MOCK_SUBJECTS } from '@/lib/mockData'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import type { StudyMaterial } from '@/types'

export function FacultyResources() {
  const toast = useToast()
  const [materials, setMaterials] = useState<StudyMaterial[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMaterial, setEditingMaterial] = useState<StudyMaterial | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<StudyMaterial | null>(null)
  const [viewingMaterial, setViewingMaterial] = useState<StudyMaterial | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    topic: '',
    subject_id: MOCK_SUBJECTS[0]?.id || 'sub-1',
    content_type: 'pdf' as 'pdf' | 'ppt' | 'doc' | 'notes' | 'link',
    file_url: 'https://storage.googleapis.com/campus-materials/doc.pdf',
    visibility: 'class' as 'class' | 'department' | 'public',
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const data = await studyMaterialService.getMaterials()
      setMaterials(data)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenAdd = () => {
    setEditingMaterial(null)
    setFormData({
      title: '',
      description: '',
      topic: 'Unit 1: Foundations',
      subject_id: MOCK_SUBJECTS[0]?.id || 'sub-1',
      content_type: 'pdf',
      file_url: 'https://storage.googleapis.com/campus-materials/syllabus-unit.pdf',
      visibility: 'class',
    })
    setModalOpen(true)
  }

  const handleOpenEdit = (item: StudyMaterial) => {
    setEditingMaterial(item)
    setFormData({
      title: item.title,
      description: item.description || '',
      topic: item.topic || 'Unit 1',
      subject_id: item.subject_id || 'sub-1',
      content_type: (item.content_type as any) || 'pdf',
      file_url: item.file_url || '',
      visibility: (item.visibility as any) || 'class',
    })
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim()) {
      toast.error('Title is required')
      return
    }

    setIsSubmitting(true)
    try {
      if (editingMaterial) {
        // Edit existing
        const updated = await studyMaterialService.uploadMaterial({
          ...formData,
          faculty_id: 'fac-1',
        })
        toast.success('Resource Updated', `"${formData.title}" has been saved.`)
      } else {
        // Create new
        await studyMaterialService.uploadMaterial({
          ...formData,
          faculty_id: 'fac-1',
        })
        toast.success('Resource Uploaded', `"${formData.title}" is now accessible to students.`)
      }
      setModalOpen(false)
      await loadData()
    } catch (err: any) {
      toast.error('Save failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsSubmitting(true)
    try {
      await studyMaterialService.deleteMaterial(deleteTarget.id)
      toast.success('Resource Removed', 'Document deleted from course library.')
      setDeleteTarget(null)
      await loadData()
    } catch (err: any) {
      toast.error('Delete failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const filteredMaterials = materials.filter((m) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      m.title.toLowerCase().includes(q) ||
      (m.topic && m.topic.toLowerCase().includes(q)) ||
      (m.subject?.name && m.subject.name.toLowerCase().includes(q)) ||
      (m.description && m.description.toLowerCase().includes(q))
    )
  })

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Course Resources & Study Materials
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Add, edit, view, and organize lecture notes, laboratory manuals, reference PDFs, and syllabus documents.
          </p>
        </div>

        <Button onClick={handleOpenAdd} leftIcon={<Plus className="w-4 h-4" />}>
          Add Resource
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search resources by title, topic, or course name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] transition-colors shadow-sm"
        />
      </div>

      {/* Resources Grid */}
      {filteredMaterials.length === 0 ? (
        <div className="bento-card p-12 text-center text-xs text-[var(--text-muted)]">
          {searchQuery ? `No course resources found matching "${searchQuery}".` : 'No course resources uploaded yet.'}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredMaterials.map((res) => {
            const sub = MOCK_SUBJECTS.find((s) => s.id === res.subject_id) || res.subject
            return (
              <div
                key={res.id}
                className="bento-card p-5 sm:p-6 flex flex-col justify-between space-y-4 hover:border-[var(--border-strong)] transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] flex items-center justify-center font-bold text-xs flex-shrink-0 border border-[var(--border-subtle)]">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="mono-pill text-[10px] uppercase font-bold">
                          {sub?.code || 'CS601'}
                        </span>
                        <span className="mono-pill text-[10px] font-mono uppercase">
                          {res.content_type}
                        </span>
                      </div>
                      <h3 className="text-xs font-bold text-[var(--text-primary)]">{res.title}</h3>
                      <p className="text-[11px] text-[var(--text-secondary)] line-clamp-1">{res.description || res.topic}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">
                    {res.topic || 'Unit 1'} · {res.created_at ? new Date(res.created_at).toLocaleDateString() : 'Active'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setViewingMaterial(res)}
                      title="View Details"
                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                    >
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleOpenEdit(res)}
                      title="Edit Resource"
                      leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                    >
                      Edit
                    </Button>
                    <button
                      onClick={() => setDeleteTarget(res)}
                      className="p-2 text-[var(--text-muted)] hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                      title="Delete Resource"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMaterial ? 'Edit Course Resource' : 'Add Course Resource'}
        subtitle="Upload or update study documents and reference materials"
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4 text-left">
          <Input
            label="Document Title"
            required
            placeholder="e.g. Unit 2: Consensus Protocols & Raft Architecture"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Assigned Course"
              value={formData.subject_id}
              onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
            >
              {MOCK_SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code}: {s.name}
                </option>
              ))}
            </Select>

            <Input
              label="Curriculum Topic / Unit"
              required
              placeholder="e.g. Unit 2: Consensus"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Resource Format"
              value={formData.content_type}
              onChange={(e) => setFormData({ ...formData, content_type: e.target.value as any })}
            >
              <option value="pdf">PDF Document</option>
              <option value="ppt">PowerPoint (PPTX)</option>
              <option value="doc">Word Document</option>
              <option value="notes">Lecture Notes</option>
              <option value="link">Cloud / External Link</option>
            </Select>

            <Select
              label="Access Scope"
              value={formData.visibility}
              onChange={(e) => setFormData({ ...formData, visibility: e.target.value as any })}
            >
              <option value="class">Enrolled Class Only</option>
              <option value="department">Entire Department</option>
              <option value="public">Campus Public</option>
            </Select>
          </div>

          <Input
            label="File URL / Storage Link"
            required
            value={formData.file_url}
            onChange={(e) => setFormData({ ...formData, file_url: e.target.value })}
          />

          <Textarea
            label="Description & Reading Instructions"
            rows={3}
            placeholder="Reading chapters, problem sets, and key takeaways..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              {editingMaterial ? 'Save Changes' : 'Upload Resource'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* VIEW DETAILS MODAL */}
      <Modal
        isOpen={!!viewingMaterial}
        onClose={() => setViewingMaterial(null)}
        title={`Course Resource: ${viewingMaterial?.title}`}
        subtitle={`${viewingMaterial?.topic || 'Unit 1'} · Format: ${viewingMaterial?.content_type.toUpperCase()}`}
        maxWidth="lg"
      >
        {viewingMaterial && (
          <div className="space-y-4 text-left">
            <div className="p-4 bg-[var(--bg-card-muted)] rounded-2xl border border-[var(--border-subtle)] space-y-2">
              <span className="text-[10px] text-[var(--text-muted)] uppercase font-mono block">Description</span>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                {viewingMaterial.description || 'No additional instructions provided for this document.'}
              </p>
            </div>

            <div className="p-3 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="font-mono text-[var(--text-secondary)] truncate max-w-xs">{viewingMaterial.file_url}</span>
              {viewingMaterial.file_url && (
                <a
                  href={viewingMaterial.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mono-pill text-xs font-bold flex items-center gap-1 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open File
                </a>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-[var(--border-subtle)]">
              <Button variant="secondary" size="sm" onClick={() => setViewingMaterial(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* DELETE CONFIRMATION */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Course Resource"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        isLoading={isSubmitting}
      />
    </div>
  )
}
