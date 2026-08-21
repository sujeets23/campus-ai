import { Users, BookOpen, GraduationCap, Briefcase, TrendingUp, AlertTriangle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useAdminMetrics, useAnnouncements } from '@/hooks/useCampusData'

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

export function AdminDashboard() {
  const { data: metrics } = useAdminMetrics()
  const { data: announcements = [] } = useAnnouncements()

  const totalStudents = metrics?.totalStudents ?? 50
  const totalFaculty = metrics?.totalFaculty ?? 10
  const totalDepts = metrics?.totalDepartments ?? 5
  const activePlacements = metrics?.activePlacements ?? 4
  const unreadAnn = metrics?.unreadAnnouncements ?? 3

  // Attendance by dept
  const attendanceData = [
    { dept: 'CSE', percentage: 84 },
    { dept: 'ECE', percentage: 79 },
    { dept: 'ME', percentage: 76 },
    { dept: 'CE', percentage: 81 },
    { dept: 'MBA', percentage: 88 },
  ]

  const deptData = [
    { name: 'CSE', value: 45 },
    { name: 'ECE', value: 35 },
    { name: 'ME', value: 25 },
    { name: 'CE', value: 20 },
    { name: 'MBA', value: 30 },
  ]

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">College management and institutional analytics</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Students', value: totalStudents, icon: <GraduationCap className="w-4 h-4" />, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Faculty Members', value: totalFaculty, icon: <Users className="w-4 h-4" />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Departments', value: totalDepts, icon: <BookOpen className="w-4 h-4" />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Active Placements', value: activePlacements, icon: <Briefcase className="w-4 h-4" />, color: 'text-purple-600 bg-purple-50' },
          { label: 'Announcements', value: unreadAnn, icon: <AlertTriangle className="w-4 h-4" />, color: 'text-amber-600 bg-amber-50' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-100 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500 leading-tight">{stat.label}</span>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${stat.color}`}>{stat.icon}</div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-semibold text-gray-700">Attendance by Department</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="dept" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[60, 100]} />
              <Tooltip formatter={(v) => `${v}%`} />
              <Bar dataKey="percentage" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-semibold text-gray-700">Student Distribution</span>
          </div>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie data={deptData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                  {deptData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5">
              {deptData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-gray-600">{d.name}</span>
                  <span className="font-medium text-gray-900">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="px-4 py-3 border-b border-gray-50">
          <span className="text-sm font-semibold text-gray-700">Recent Announcements</span>
        </div>
        <div className="divide-y divide-gray-50">
          {announcements.slice(0, 4).map((ann) => (
            <div key={ann.id} className="flex items-center gap-3 px-4 py-3">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${ann.priority === 'urgent' ? 'bg-red-500' : ann.priority === 'high' ? 'bg-amber-500' : 'bg-gray-300'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 truncate">{ann.title}</p>
                <p className="text-xs text-gray-400">{ann.author?.name || 'Admin'} · {ann.category}</p>
              </div>
              <span className="text-xs font-medium text-gray-500 capitalize px-2 py-0.5 bg-gray-50 rounded-full">{ann.priority}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
