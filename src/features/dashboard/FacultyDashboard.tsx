import { useAuth } from '@/features/auth/AuthContext'
import { formatDate, formatTime } from '@/lib/utils'
import { CalendarDays, ClipboardList, Users, CheckSquare, Plus, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useFacultyTimetable, useAssignments } from '@/hooks/useCampusData'

export function FacultyDashboard() {
  const { user } = useAuth()
  const faculty = user?.faculty
  const profile = user?.profile
  const facultyId = faculty?.id || 'faculty-1'

  const today = new Date()
  const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay()

  const { data: myClasses = [] } = useFacultyTimetable(facultyId)
  const { data: allAssignments = [] } = useAssignments()

  const todayClasses = myClasses
    .filter((t) => t.day_of_week === dayOfWeek)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))

  const myAssignments = allAssignments.filter((a) => a.faculty_id === facultyId)
  const studentCount = 50

  const quickActions = [
    { label: 'Mark Attendance', icon: CheckSquare, to: '/attendance', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { label: 'Create Assignment', icon: Plus, to: '/assignments', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { label: 'View Timetable', icon: CalendarDays, to: '/timetable', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { label: 'Announcements', icon: BookOpen, to: '/announcements', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  ]

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Faculty Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          {profile?.name} · {faculty?.designation || 'Professor'} · {faculty?.department?.name || 'Department'}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Today's Classes", value: todayClasses.length, icon: <CalendarDays className="w-4 h-4" />, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'My Assignments', value: myAssignments.length, icon: <ClipboardList className="w-4 h-4" />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Total Students', value: studentCount, icon: <Users className="w-4 h-4" />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Subjects', value: new Set(myClasses.map(c => c.subject_id)).size || 2, icon: <BookOpen className="w-4 h-4" />, color: 'text-purple-600 bg-purple-50' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-100 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">{stat.label}</span>
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', stat.color)}>{stat.icon}</div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-50">
            <CalendarDays className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-semibold text-gray-700">Today's Classes</span>
          </div>
          <div className="p-3 space-y-2">
            {todayClasses.length === 0 ? (
              <p className="text-center text-sm text-gray-500 py-8">No classes scheduled today</p>
            ) : (
              todayClasses.map((cls) => (
                <div key={cls.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100">
                  <div className="text-center min-w-[52px]">
                    <p className="text-xs font-semibold text-gray-700">{formatTime(cls.start_time)}</p>
                    <p className="text-xs text-gray-400">{formatTime(cls.end_time)}</p>
                  </div>
                  <div className="w-px h-8 bg-gray-200" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{cls.subject?.name}</p>
                    <p className="text-xs text-gray-500">Section {cls.section} · Room {cls.room}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100">
          <div className="px-4 py-3 border-b border-gray-50">
            <span className="text-sm font-semibold text-gray-700">Quick Actions</span>
          </div>
          <div className="p-3 grid grid-cols-2 gap-2">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                to={action.to}
                className={cn('flex flex-col items-center gap-2 p-4 rounded-xl border transition-all hover:shadow-sm text-center', action.color)}
              >
                <action.icon className="w-5 h-5" />
                <span className="text-xs font-medium">{action.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
            <span className="text-sm font-semibold text-gray-700">My Assignments</span>
            <Link to="/assignments" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">View all</Link>
          </div>
          <div className="p-3 space-y-2">
            {myAssignments.slice(0, 4).map((assign) => (
              <div key={assign.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">{assign.title}</p>
                  <p className="text-xs text-gray-500">{assign.subject?.name} · Section {assign.section}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-gray-700">Due: {formatDate(assign.due_date)}</p>
                  <p className="text-xs text-gray-400">{assign.max_marks} marks</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
