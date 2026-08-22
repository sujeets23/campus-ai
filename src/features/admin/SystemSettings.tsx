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
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">System Settings & Policies</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Configure global platform parameters, security policies, and active academic year</p>
        </div>

        <button
          onClick={handleSave}
          className="mono-btn-primary"
        >
          <Save className="w-4 h-4" />
          Save Configurations
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {successMsg}
        </div>
      )}

      {/* Academic Term Configuration */}
      <div className="bento-card p-6 space-y-4">
        <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Settings className="w-4 h-4 text-[var(--text-primary)]" />
          Academic Calendar Session
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Active Academic Year</label>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-xl text-[var(--text-primary)]"
            >
              <option value="2024-2025">2024 - 2025 (Current Session)</option>
              <option value="2025-2026">2025 - 2026 (Upcoming Session)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Semester Term</label>
            <select className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-xl text-[var(--text-primary)]">
              <option>Even Semester (Spring 2024)</option>
              <option>Odd Semester (Fall 2024)</option>
            </select>
          </div>
        </div>
      </div>

      {/* System Toggles */}
      <div className="bento-card p-6 space-y-4">
        <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Server className="w-4 h-4 text-[var(--text-primary)]" />
          Platform Environment & Security Controls
        </h2>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
            <div>
              <p className="font-bold text-[var(--text-primary)]">Campus AI Assistant Engine</p>
              <p className="text-[11px] text-[var(--text-secondary)]">Enable natural language query answering for all authenticated portals.</p>
            </div>
            <input
              type="checkbox"
              checked={aiAssistantEnabled}
              onChange={(e) => setAiAssistantEnabled(e.target.checked)}
              className="rounded h-4 w-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
            <div>
              <p className="font-bold text-[var(--text-primary)]">Automated Hourly Cloud Backups</p>
              <p className="text-[11px] text-[var(--text-secondary)]">Store encrypted snapshots of student submissions and database records.</p>
            </div>
            <input
              type="checkbox"
              checked={autoBackup}
              onChange={(e) => setAutoBackup(e.target.checked)}
              className="rounded h-4 w-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-card-muted)] border border-[var(--border-subtle)]">
            <div>
              <p className="font-bold text-[var(--text-primary)]">System Maintenance Mode</p>
              <p className="text-[11px] text-[var(--text-secondary)]">Temporarily restrict student & faculty logins during maintenance windows.</p>
            </div>
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="rounded h-4 w-4 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
