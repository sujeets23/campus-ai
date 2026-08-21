import { useState } from 'react'
import { FolderUp, Plus, FileText, Download, Trash2, X, CheckCircle2 } from 'lucide-react'
import { MOCK_SUBJECTS } from '@/lib/mockData'

interface ResourceItem {
  id: string
  title: string
  subjectId: string
  fileType: string
  fileSize: string
  uploadDate: string
}

const INITIAL_RESOURCES: ResourceItem[] = [
  { id: 'res-1', title: 'Unit 1: Introduction to DBMS Architecture', subjectId: 'sub-2', fileType: 'PDF', fileSize: '4.2 MB', uploadDate: '2024-02-10' },
  { id: 'res-2', title: 'Unit 2: Relational Algebra & SQL Cheat Sheet', subjectId: 'sub-2', fileType: 'PDF', fileSize: '1.8 MB', uploadDate: '2024-02-18' },
  { id: 'res-3', title: 'Lab Manual: Machine Learning Experiments', subjectId: 'sub-1', fileType: 'ZIP', fileSize: '12.5 MB', uploadDate: '2024-03-01' },
]

export function FacultyResources() {
  const [resources, setResources] = useState<ResourceItem[]>(INITIAL_RESOURCES)
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [subjectId, setSubjectId] = useState(MOCK_SUBJECTS[0]?.id ?? 'sub-1')
  const [fileName, setFileName] = useState('')
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title) return

    const newRes: ResourceItem = {
      id: `res-${Date.now()}`,
      title,
      subjectId,
      fileType: 'PDF',
      fileSize: '3.4 MB',
      uploadDate: new Date().toISOString().split('T')[0]
    }

    setResources([newRes, ...resources])
    setShowModal(false)
    setTitle('')
    setSuccessMsg('Course resource uploaded and accessible to students!')
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  const handleDelete = (id: string) => {
    setResources(prev => prev.filter(r => r.id !== id))
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Course Resources & Materials</h1>
          <p className="text-xs text-slate-500 mt-1">Upload lecture notes, laboratory manuals, reference PDFs, and syllabus documents</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-600/20"
        >
          <Plus className="w-4 h-4" />
          + Upload Resource
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {resources.map((res) => {
          const sub = MOCK_SUBJECTS.find(s => s.id === res.subjectId)
          return (
            <div key={res.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between gap-4 hover:shadow-md transition-all">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {sub?.name ?? 'Course'}
                  </span>
                  <h3 className="text-xs font-bold text-slate-900 mt-1">{res.title}</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">{res.fileType} • {res.fileSize} • Uploaded {res.uploadDate}</p>
                </div>
              </div>

              <button
                onClick={() => handleDelete(res.id)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>

      {/* Upload Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Upload Course Material</h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Resource Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Unit 3: Normalization Lecture Notes"
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject</label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {MOCK_SUBJECTS.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">File Upload</label>
                <input
                  type="file"
                  required
                  onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 cursor-pointer border border-slate-200 rounded-xl p-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-600/20"
                >
                  Confirm Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
