import { useState } from 'react'
import { Settings, Moon, Sun, Bell, Shield, Key, Eye, EyeOff } from 'lucide-react'

export function SettingsPage() {
  const [darkMode, setDarkMode] = useState(false)
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [attendanceAlerts, setAttendanceAlerts] = useState(true)
  const [assignmentAlerts, setAssignmentAlerts] = useState(true)

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Settings className="w-6 h-6 text-indigo-600" />
          Settings & Preferences
        </h1>
        <p className="text-sm text-gray-500 mt-1">Customize system notifications, appearance, and credentials</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100 shadow-sm overflow-hidden">
        {/* Appearance */}
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl">
              {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm">Theme Mode</h3>
              <p className="text-xs text-gray-500">Switch between light and high-contrast dark theme</p>
            </div>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`w-12 h-6 rounded-full transition-colors relative ${darkMode ? 'bg-indigo-600' : 'bg-gray-200'}`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                darkMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Notifications */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm">Alerts & Notifications</h3>
              <p className="text-xs text-gray-500">Choose what campus updates trigger high-priority alerts</p>
            </div>
          </div>

          <div className="space-y-3 pl-12">
            <label className="flex items-center justify-between text-xs text-gray-700 cursor-pointer">
              <span>Attendance warnings (&lt; 75%)</span>
              <input
                type="checkbox"
                checked={attendanceAlerts}
                onChange={e => setAttendanceAlerts(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-gray-700 cursor-pointer">
              <span>Assignment deadlines (due within 48 hours)</span>
              <input
                type="checkbox"
                checked={assignmentAlerts}
                onChange={e => setAssignmentAlerts(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-gray-700 cursor-pointer">
              <span>Placement drives & eligibility notifications</span>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={e => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded"
              />
            </label>
          </div>
        </div>

        {/* Security */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm">Account Security</h3>
              <p className="text-xs text-gray-500">Update password and institutional two-factor auth</p>
            </div>
          </div>

          <div className="pl-12">
            <button className="px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all">
              Change Password
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
