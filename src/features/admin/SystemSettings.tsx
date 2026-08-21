import { useState } from 'react'
import { Settings, ShieldCheck, Database, Lock, Server, Save, CheckCircle2 } from 'lucide-react'

export function SystemSettings() {
  const [academicYear, setAcademicYear] = useState('2024-2025')
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [autoBackup, setAutoBackup] = useState(true)
  const [aiAssistantEnabled, setAiAssistantEnabled] = useState(true)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleSave = () => {
    setSuccessMsg('System configuration and security policies saved successfully!')
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System Settings & Policies</h1>
          <p className="text-xs text-slate-500 mt-1">Configure global platform parameters, security policies, and active academic year</p>
        </div>

        <button
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-rose-600/30"
        >
          <Save className="w-4 h-4" />
          Save Changes
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      {/* Academic Term Configuration */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Settings className="w-4 h-4 text-rose-600" />
          Academic Calendar Session
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Active Academic Year</label>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="2024-2025">2024 - 2025 (Current)</option>
              <option value="2025-2026">2025 - 2026 (Upcoming)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Semester Term</label>
            <select className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl">
              <option>Even Semester (Spring 2024)</option>
              <option>Odd Semester (Fall 2024)</option>
            </select>
          </div>
        </div>
      </div>

      {/* System Toggles */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Server className="w-4 h-4 text-rose-600" />
          Platform Environment & Security Controls
        </h2>

        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div>
              <p className="font-bold text-slate-900">Campus AI Assistant Engine</p>
              <p className="text-[11px] text-slate-500">Enable natural language query answering for all authenticated portals.</p>
            </div>
            <input
              type="checkbox"
              checked={aiAssistantEnabled}
              onChange={(e) => setAiAssistantEnabled(e.target.checked)}
              className="rounded text-rose-600 h-4 w-4"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div>
              <p className="font-bold text-slate-900">Automated Hourly Cloud Backups</p>
              <p className="text-[11px] text-slate-500">Store encrypted snapshots of student submissions and database records.</p>
            </div>
            <input
              type="checkbox"
              checked={autoBackup}
              onChange={(e) => setAutoBackup(e.target.checked)}
              className="rounded text-rose-600 h-4 w-4"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div>
              <p className="font-bold text-slate-900">System Maintenance Mode</p>
              <p className="text-[11px] text-slate-500">Temporarily restrict student & faculty logins during maintenance windows.</p>
            </div>
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="rounded text-rose-600 h-4 w-4"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
