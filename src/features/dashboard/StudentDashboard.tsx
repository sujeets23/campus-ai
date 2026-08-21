import { Link } from 'react-router-dom'
import {
  CalendarDays, CheckSquare, ClipboardList, Megaphone,
  Briefcase, TrendingUp, AlertTriangle, Clock, ChevronRight, Bot
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { cn, getGreeting, getAttendanceStatus, formatDate, formatTime } from '@/lib/utils'
import {
  MOCK_TIMETABLE, MOCK_ATTENDANCE, MOCK_ASSIGNMENTS, MOCK_ANNOUNCEMENTS,
  MOCK_EVENTS, MOCK_PLACEMENTS, MOCK_NOTIFICATIONS, MOCK_SUBJECTS
} from '@/lib/mockData'

function AttendanceSummary(studentId: string) {
  const subjectMap: Record<string, { total: number; attended: number }> = {}
  MOCK_ATTENDANCE
    .filter((a) => a.student_id === studentId)
    .forEach((a) => {
      if (!subjectMap[a.subject_id]) subjectMap[a.subject_id] = { total: 0, attended: 0 }
      subjectMap[a.subject_id].total++
      if (a.status === 'present' || a.status === 'late') subjectMap[a.subject_id].attended++
    })

  let totalClasses = 0, totalAttended = 0
  const bySubject = Object.entries(subjectMap).map(([subjectId, data]) => {
    totalClasses += data.total
    totalAttended += data.attended
    const percentage = data.total ? Math.round((data.attended / data.total) * 100) : 0
    const subject = MOCK_SUBJECTS.find((s) => s.id === subjectId)
    return { subjectId, subjectName: subject?.name ?? subjectId, subjectCode: subject?.code ?? '', ...data, percentage, status: getAttendanceStatus(percentage) }
  })

  const overall = totalClasses ? Math.round((totalAttended / totalClasses) * 100) : 0
  return { overall, totalClasses, totalAttended, bySubject }
}

export function StudentDashboard() {
  const { user } = useAuth()
  const student = user?.student
  const profile = user?.profile

  const today = new Date()
  const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay() // Sunday = 7
  const todayClasses = MOCK_TIMETABLE
    .filter((t) => t.day_of_week === dayOfWeek && t.section === student?.section)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))

  const attendance = AttendanceSummary(student?.id ?? 'student-1')
  const pendingAssignments = MOCK_ASSIGNMENTS.filter((a) => {
    const isDue = new Date(a.due_date) >= today
    return isDue
  })
  const overdueAssignments = MOCK_ASSIGNMENTS.filter((a) => new Date(a.due_date) < today)
  const unreadNotifs = MOCK_NOTIFICATIONS.filter((n) => !n.read_at).length
  const eligiblePlacements = MOCK_PLACEMENTS.filter((p) => p.is_eligible)
  const criticalAttendance = attendance.bySubject.filter((s) => s.status === 'critical' || s.status === 'warning')
  const upcomingEvents = MOCK_EVENTS.slice(0, 2)
  const latestAnnouncements = MOCK_ANNOUNCEMENTS.filter((a) => !a.is_read).slice(0, 3)

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {getGreeting()}, {profile?.name.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            {student && ` · ${student.roll_no} · Sem ${student.current_semester}, Section ${student.section}`}
          </p>
        </div>
        <Link
          to="/ai"
          className="hidden sm:flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Bot className="w-4 h-4" />
          Ask CampusAI
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Overall Attendance"
          value={`${attendance.overall}%`}
          icon={<CheckSquare className="w-4 h-4" />}
          color={attendance.overall >= 75 ? 'text-emerald-600 bg-emerald-50' : attendance.overall >= 65 ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50'}
          sub={`${attendance.totalAttended}/${attendance.totalClasses} classes`}
        />
        <StatCard
          label="Pending Assignments"
          value={pendingAssignments.length.toString()}
          icon={<ClipboardList className="w-4 h-4" />}
          color="text-indigo-600 bg-indigo-50"
          sub={overdueAssignments.length > 0 ? `${overdueAssignments.length} overdue` : 'All on track'}
        />
        <StatCard
          label="Eligible Placements"
          value={eligiblePlacements.length.toString()}
          icon={<Briefcase className="w-4 h-4" />}
          color="text-purple-600 bg-purple-50"
          sub="Companies hiring"
        />
        <StatCard
          label="Notifications"
          value={unreadNotifs.toString()}
          icon={<TrendingUp className="w-4 h-4" />}
          color="text-blue-600 bg-blue-50"
          sub="Unread alerts"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's schedule */}
          <Card title="Today's Schedule" icon={<CalendarDays className="w-4 h-4" />} linkTo="/timetable" linkLabel="Full timetable">
            {todayClasses.length === 0 ? (
              <EmptyState icon="🎉" message="No classes today. Enjoy your day!" />
            ) : (
              <div className="space-y-2">
                {todayClasses.map((cls) => {
                  const now = new Date()
                  const [sh, sm] = cls.start_time.split(':').map(Number)
                  const [eh, em] = cls.end_time.split(':').map(Number)
                  const startMins = sh * 60 + sm
                  const endMins = eh * 60 + em
                  const nowMins = now.getHours() * 60 + now.getMinutes()
                  const isOngoing = nowMins >= startMins && nowMins < endMins
                  const isPast = nowMins >= endMins

                  return (
                    <div
                      key={cls.id}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border transition-all',
                        isOngoing ? 'border-indigo-200 bg-indigo-50' : isPast ? 'border-gray-100 bg-gray-50 opacity-60' : 'border-gray-100 bg-white'
                      )}
                    >
                      <div className="text-center min-w-[52px]">
                        <p className="text-xs font-semibold text-gray-700">{formatTime(cls.start_time)}</p>
                        <p className="text-xs text-gray-400">{formatTime(cls.end_time)}</p>
                      </div>
                      <div className="w-px h-8 bg-gray-200" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{cls.subject?.name}</p>
                        <p className="text-xs text-gray-500">{cls.faculty?.profile.name} · Room {cls.room}</p>
                      </div>
                      {isOngoing && (
                        <span className="text-xs font-medium text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full flex-shrink-0">
                          Now
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </Card>

          {/* Assignments */}
          <Card title="Assignments" icon={<ClipboardList className="w-4 h-4" />} linkTo="/assignments" linkLabel="All assignments">
            {MOCK_ASSIGNMENTS.length === 0 ? (
              <EmptyState icon="✅" message="You're all caught up!" />
            ) : (
              <div className="space-y-2">
                {[...overdueAssignments, ...pendingAssignments].slice(0, 4).map((assign) => {
                  const isOverdue = new Date(assign.due_date) < today
                  const daysLeft = Math.ceil((new Date(assign.due_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

                  return (
                    <div key={assign.id} className="flex items-start gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-all">
                      <div className={cn('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', isOverdue ? 'bg-red-500' : daysLeft <= 3 ? 'bg-amber-500' : 'bg-gray-300')} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{assign.title}</p>
                        <p className="text-xs text-gray-500">{assign.subject?.code} · {assign.faculty?.profile.name}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={cn('text-xs font-medium', isOverdue ? 'text-red-600' : daysLeft <= 3 ? 'text-amber-600' : 'text-gray-500')}>
                          {isOverdue ? 'Overdue' : daysLeft === 0 ? 'Due today' : `${daysLeft}d left`}
                        </p>
                        <p className="text-xs text-gray-400">{formatDate(assign.due_date)}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Attendance alerts */}
          {criticalAttendance.length > 0 && (
            <Card title="Attendance Alerts" icon={<AlertTriangle className="w-4 h-4 text-amber-500" />} linkTo="/attendance" linkLabel="View details">
              <div className="space-y-2">
                {criticalAttendance.map((sub) => (
                  <div key={sub.subjectId} className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50 border border-amber-100">
                    <div>
                      <p className="text-xs font-medium text-gray-800 truncate max-w-[120px]">{sub.subjectName}</p>
                      <p className="text-xs text-gray-500">{sub.subjectCode}</p>
                    </div>
                    <span className={cn(
                      'text-xs font-bold px-2 py-0.5 rounded-full',
                      sub.status === 'critical' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    )}>
                      {sub.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Announcements */}
          <Card title="Announcements" icon={<Megaphone className="w-4 h-4" />} linkTo="/announcements" linkLabel="All">
            {latestAnnouncements.length === 0 ? (
              <EmptyState icon="📢" message="No new announcements" />
            ) : (
              <div className="space-y-2">
                {latestAnnouncements.map((ann) => (
                  <div key={ann.id} className="p-2.5 rounded-lg border border-gray-100 hover:border-gray-200 transition-all">
                    <div className="flex items-start gap-2">
                      <div className={cn(
                        'w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0',
                        ann.priority === 'urgent' ? 'bg-red-500' : ann.priority === 'high' ? 'bg-amber-500' : 'bg-gray-300'
                      )} />
                      <div>
                        <p className="text-xs font-medium text-gray-900 line-clamp-2">{ann.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{formatDate(ann.published_at)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming events */}
          <Card title="Events" icon={<Clock className="w-4 h-4" />} linkTo="/events" linkLabel="All events">
            {upcomingEvents.length === 0 ? (
              <EmptyState icon="🗓" message="No upcoming events" />
            ) : (
              <div className="space-y-2">
                {upcomingEvents.map((event) => (
                  <div key={event.id} className="p-2.5 rounded-lg border border-gray-100 hover:border-gray-200 transition-all">
                    <p className="text-xs font-medium text-gray-900 line-clamp-1">{event.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(event.event_date)} · {event.venue}</p>
                    {event.is_registered && (
                      <span className="text-xs text-emerald-600 font-medium">✓ Registered</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* CampusAI prompt */}
          <Link
            to="/ai"
            className="block p-4 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-white hover:from-indigo-700 hover:to-indigo-800 transition-all shadow-sm"
          >
            <div className="flex items-center gap-2 mb-2">
              <Bot className="w-5 h-5" />
              <span className="font-semibold text-sm">Ask CampusAI</span>
            </div>
            <p className="text-indigo-200 text-xs">
              "What's my next class?" · "How is my attendance?" · "Which assignments are due?"
            </p>
            <div className="mt-3 text-xs font-medium text-indigo-100 flex items-center gap-1">
              Start chatting <ChevronRight className="w-3 h-3" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}

// ---- Sub-components ----

function StatCard({ label, value, icon, color, sub }: { label: string; value: string; icon: React.ReactNode; color: string; sub: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-2 hover:shadow-sm transition-all">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500">{label}</span>
        <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', color)}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-400">{sub}</p>
    </div>
  )
}

function Card({ title, icon, linkTo, linkLabel, children }: { title: string; icon: React.ReactNode; linkTo: string; linkLabel: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
        <div className="flex items-center gap-2 text-gray-700">
          {icon}
          <span className="text-sm font-semibold">{title}</span>
        </div>
        <Link to={linkTo} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
          {linkLabel} <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="p-3">{children}</div>
    </div>
  )
}

function EmptyState({ icon, message }: { icon: string; message: string }) {
  return (
    <div className="text-center py-6">
      <div className="text-2xl mb-1">{icon}</div>
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  )
}
