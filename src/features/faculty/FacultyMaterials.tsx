import { useState, useEffect } from 'react'
import { FolderOpen, Plus, Download, FileText, Trash2, ExternalLink } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { studyMaterialService } from '@/services/studyMaterialService'
import { facultyService } from '@/services/facultyService'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { StudyMaterial, FacultyClass } from '@/types'

export function FacultyMaterials() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [materials, setMaterials] = useState<StudyMaterial[]>([])
  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    topic: '',
    subject_id: 'sub-1',
    content_type: 'pdf' as any,
    file_url: '',
    visibility: 'class' as any,
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [mats, cls] = await Promise.all([
        studyMaterialService.getMaterials(undefined, facultyId),
        facultyService.getMyClasses(facultyId),
      ])
      setMaterials(mats)
      setClasses(cls)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [facultyId])

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await studyMaterialService.uploadMaterial({
        ...formData,
        faculty_id: facultyId,
      })
      toast.success('Document Published', `"${formData.title}" is now available for students.`)
      setModalOpen(false)
      setFormData({
        title: '',
        description: '',
        topic: '',
        subject_id: 'sub-1',
        content_type: 'pdf',
        file_url: '',
        visibility: 'class',
      })
      await loadData()
    } catch (err: any) {
      toast.error('Failed to publish material', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await studyMaterialService.deleteMaterial(id)
      toast.success('Material Removed', 'Resource deleted from library.')
      await loadData()
    } catch (err: any) {
      toast.error('Delete failed', err.message)
    }
  }

  const columns: Column<StudyMaterial>[] = [
    {
      key: 'title',
      header: 'Study Document / Resource',
      sortable: true,
      render: (r) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="mono-pill text-[10px] uppercase font-bold">{r.content_type}</span>
            <span className="font-bold text-[var(--text-primary)]">{r.title}</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] line-clamp-1">{r.description || 'No description provided.'}</p>
        </div>
      ),
    },
    {
      key: 'topic',
      header: 'Topic / Unit Mapping',
      sortable: true,
      render: (r) => <span className="mono-pill text-[10px]">{r.topic || 'Unit 1'}</span>,
    },
    {
      key: 'subject',
      header: 'Assigned Course',
      render: (r) => (
        <span className="font-mono text-xs">{r.subject?.name || 'Distributed Systems'}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Access & Actions',
      className: 'text-right',
      render: (r) => (
        <div className="flex items-center justify-end gap-2">
          {r.file_url && (
            <a
              href={r.file_url}
              target="_blank"
              rel="noreferrer"
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              title="Open document"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          <button
            onClick={() => handleDelete(r.id)}
            className="p-1.5 text-[var(--text-muted)] hover:text-red-500 transition-colors cursor-pointer"
            title="Delete material"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Course Study Materials & Syllabus Documents
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Upload lecture notes, presentation decks, and supplementary materials for your classes.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Upload Material
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={materials}
        searchKey="title"
        searchPlaceholder="Search materials..."
        isLoading={isLoading}
        emptyMessage="No study materials published yet."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Upload Course Study Material"
        subtitle="Publish notes, presentations, or reference documents"
        maxWidth="lg"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <Input
            label="Material Title"
            required
            placeholder="e.g. Distributed Consensus & Raft Architecture Slides"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Assigned Subject"
              value={formData.subject_id}
              onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.subject_id}>
                  {c.subject_code}: {c.subject_name}
                </option>
              ))}
            </Select>

            <Input
              label="Topic / Unit Name"
              required
              placeholder="e.g. Unit 2: Consensus"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Content Format"
              value={formData.content_type}
              onChange={(e) => setFormData({ ...formData, content_type: e.target.value as any })}
            >
              <option value="pdf">PDF Document</option>
              <option value="ppt">PowerPoint (PPTX)</option>
              <option value="doc">Word Document</option>
              <option value="notes">Lecture Notes</option>
              <option value="link">Web / Cloud Link</option>
            </Select>

            <Select
              label="Visibility Scope"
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
            placeholder="https://storage.googleapis.com/... or Google Drive URL"
            value={formData.file_url}
            onChange={(e) => setFormData({ ...formData, file_url: e.target.value })}
          />

          <Textarea
            label="Description & Reading Notes"
            rows={3}
            placeholder="Key concepts discussed, reading pages, and textbook references..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              Publish Document
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
