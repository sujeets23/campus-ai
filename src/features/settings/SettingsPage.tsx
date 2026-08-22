import { useState } from 'react'
import { Settings, Moon, Sun, Bell, Key } from 'lucide-react'
import { useTheme } from '@/components/common/ThemeProvider'

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [attendanceAlerts, setAttendanceAlerts] = useState(true)
  const [assignmentAlerts, setAssignmentAlerts] = useState(true)

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Settings className="w-6 h-6" />
          Settings & Preferences
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Customize system notifications, appearance, and credentials</p>
      </div>

      <div className="bento-card divide-y divide-[var(--border-subtle)] overflow-hidden">
        {/* Appearance */}
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[var(--bg-card-muted)] text-[var(--text-primary)] rounded-xl border border-[var(--border-subtle)]">
              {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-[var(--text-primary)] text-sm">Theme Mode</h3>
              <p className="text-xs text-[var(--text-secondary)]">Switch between pure light and high-contrast dark theme</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className={`w-12 h-6 rounded-full transition-colors relative ${theme === 'dark' ? 'bg-white' : 'bg-black'}`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-[var(--bg-card)] absolute top-0.5 transition-transform ${
                theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Notifications */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-[var(--bg-card-muted)] text-[var(--text-primary)] rounded-xl border border-[var(--border-subtle)]">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[var(--text-primary)] text-sm">Alerts & Notifications</h3>
              <p className="text-xs text-[var(--text-secondary)]">Choose what campus updates trigger high-priority alerts</p>
            </div>
          </div>

          <div className="space-y-3 pl-12">
            <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] cursor-pointer">
              <span>Attendance warnings (&lt; 75%)</span>
              <input
                type="checkbox"
                checked={attendanceAlerts}
                onChange={e => setAttendanceAlerts(e.target.checked)}
                className="w-4 h-4 rounded cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] cursor-pointer">
              <span>Assignment deadlines (due within 48 hours)</span>
              <input
                type="checkbox"
                checked={assignmentAlerts}
                onChange={e => setAssignmentAlerts(e.target.checked)}
                className="w-4 h-4 rounded cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-[var(--text-secondary)] cursor-pointer">
              <span>Placement drives & eligibility notifications</span>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={e => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Security */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[var(--bg-card-muted)] text-[var(--text-primary)] rounded-xl border border-[var(--border-subtle)]">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[var(--text-primary)] text-sm">Account Security</h3>
              <p className="text-xs text-[var(--text-secondary)]">Update password and institutional two-factor auth</p>
            </div>
          </div>

          <div className="pl-12">
            <button className="mono-btn-secondary py-2 px-4 text-xs">
              Change Password
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
