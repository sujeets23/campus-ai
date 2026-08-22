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
import { Tabs } from '@/components/ui/Tabs'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { ActionConfirmModal } from '@/components/common/ActionConfirmModal'
import { RecentlyDeletedView } from '@/components/common/RecentlyDeletedView'
import type { StudyMaterial, FacultyClass, DeletedItemRecord } from '@/types'

export function FacultyMaterials() {
  const { user } = useAuth()
  const facultyId = user?.faculty?.id || 'fac-1'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('active')
  const [materials, setMaterials] = useState<StudyMaterial[]>([])
  const [deletedMaterials, setDeletedMaterials] = useState<DeletedItemRecord[]>([])
  const [classes, setClasses] = useState<FacultyClass[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false)
  const [materialToDelete, setMaterialToDelete] = useState<StudyMaterial | null>(null)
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
      const [mats, delList, cls] = await Promise.all([
        studyMaterialService.getMaterials(undefined, facultyId),
        studyMaterialService.getDeletedMaterials(),
        facultyService.getMyClasses(facultyId),
      ])
      setMaterials(mats)
      setDeletedMaterials(delList)
      setClasses(cls)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [facultyId])

  const handleOpenPublish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.file_url) {
      toast.error('Missing fields', 'Title and Resource URL are required.')
      return
    }
    setIsPublishConfirmOpen(true)
  }

  const handleCommitPublish = async () => {
    setIsSubmitting(true)
    try {
      await studyMaterialService.uploadMaterial({
        ...formData,
        faculty_id: facultyId,
      })
      toast.success('Material Uploaded', `"${formData.title}" shared with students.`)
      setIsPublishConfirmOpen(false)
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
      toast.error('Upload failed', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!materialToDelete) return
    setIsSubmitting(true)
    try {
      await studyMaterialService.softDeleteMaterial(materialToDelete.id, user?.profile?.id)
      toast.success('Resource Moved to Trash', 'Moved to Recently Deleted tab.')
      setMaterialToDelete(null)
      await loadData()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRestore = async (id: string) => {
    await studyMaterialService.restoreMaterial(id)
    toast.success('Resource Restored', 'Restored to active course materials.')
    await loadData()
  }

  const handlePermanentDelete = async (id: string) => {
    await studyMaterialService.permanentDeleteMaterial(id)
    toast.success('Resource Erased', 'Permanently deleted from database.')
    await loadData()
  }

  const columns: Column<StudyMaterial>[] = [
    {
      key: 'title',
      header: 'Resource & Topic',
      sortable: true,
      render: (r) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="mono-pill text-[10px] uppercase font-bold">{r.content_type}</span>
            <span className="font-bold text-[var(--text-primary)]">{r.title}</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] line-clamp-1">{r.description || r.topic}</p>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject',
      render: (r) => <Badge variant="solid">{r.subject?.code || 'CS601'}</Badge>,
    },
    {
      key: 'created_at',
      header: 'Date',
      sortable: true,
      render: (r) => <span className="font-mono text-xs">{r.created_at ? new Date(r.created_at).toLocaleDateString() : 'Recent'}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.open(r.file_url, '_blank')}
            leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
          >
            Access
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setMaterialToDelete(r)}
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          >
            Remove
          </Button>
        </div>
      ),
    },
  ]

  const tabs = [
    { id: 'active', label: 'Course Materials & Notes', count: materials.length },
    {
      id: 'trash',
      label: 'Recently Deleted',
      badge: deletedMaterials.length > 0 ? String(deletedMaterials.length) : undefined,
    },
  ]

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-200 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <FolderOpen className="w-6 h-6 text-indigo-500" />
            Course Materials & Lecture Handouts
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Distribute lecture slides, reference papers, and sample problem sets.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Upload Material
        </Button>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'active' && (
        <DataTable
          columns={columns}
          data={materials}
          searchKey="title"
          searchPlaceholder="Search materials..."
        />
      )}

      {activeTab === 'trash' && (
        <RecentlyDeletedView
          moduleName="Study Materials"
          items={deletedMaterials}
          onRestore={handleRestore}
          onPermanentDelete={handlePermanentDelete}
          isLoading={isLoading}
        />
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Upload Course Study Material"
        subtitle="Attach lecture slides or reference readings"
        maxWidth="lg"
      >
        <form onSubmit={handleOpenPublish} className="space-y-4">
          <Input
            label="Document Title"
            required
            placeholder="e.g. Distributed Consensus (Paxos & Raft) Lecture Slides"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Subject"
              value={formData.subject_id}
              onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.subject_id}>
                  {c.subject?.name || c.subject_name} ({c.subject?.code || c.subject_code})
                </option>
              ))}
            </Select>
            <Select
              label="Format / Type"
              value={formData.content_type}
              onChange={(e) => setFormData({ ...formData, content_type: e.target.value as any })}
            >
              <option value="pdf">PDF Document</option>
              <option value="ppt">Presentation (PPT)</option>
              <option value="doc">Word Document</option>
              <option value="link">Reference Link</option>
            </Select>
          </div>

          <Input
            label="Resource URL / Cloud Storage Link"
            required
            placeholder="https://drive.google.com/..."
            value={formData.file_url}
            onChange={(e) => setFormData({ ...formData, file_url: e.target.value })}
          />

          <Textarea
            label="Topic & Chapter Notes"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Review & Upload
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ActionConfirmModal
        isOpen={isPublishConfirmOpen}
        onClose={() => setIsPublishConfirmOpen(false)}
        onConfirm={handleCommitPublish}
        title="Confirm Material Upload"
        message={`Are you sure you want to upload "${formData.title}" for your students?`}
        confirmText="Publish Material"
        variant="primary"
        isLoading={isSubmitting}
      />

      {/* Soft Delete Dialog */}
      <ActionConfirmModal
        isOpen={Boolean(materialToDelete)}
        onClose={() => setMaterialToDelete(null)}
        onConfirm={handleSoftDelete}
        title="Remove Resource"
        message={`Are you sure you want to remove "${materialToDelete?.title}"?`}
        confirmText="Move to Trash"
        variant="danger"
        isLoading={isSubmitting}
      />
    </div>
  )
}
