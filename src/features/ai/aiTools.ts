import {
  MOCK_TIMETABLE,
  MOCK_ATTENDANCE,
  MOCK_ASSIGNMENTS,
  MOCK_RESULTS,
  MOCK_ANNOUNCEMENTS,
  MOCK_EVENTS,
  MOCK_WORKSHOPS,
  MOCK_PLACEMENTS,
  MOCK_NOTIFICATIONS,
  MOCK_SUBJECTS,
  MOCK_STUDENTS,
} from '@/lib/mockData'
import { formatTime, formatDate, getAttendanceStatus } from '@/lib/utils'
import type { AuthUser } from '@/types'

export interface ToolExecutionResult {
  toolName: string
  data: any
  summaryText: string
}

export function executeCampusAITool(query: string, user: AuthUser | null): ToolExecutionResult | null {
  const q = query.toLowerCase()
  const student = user?.student || MOCK_STUDENTS[0]
  const studentId = student.id

  // 1. Next Class / Today's Schedule
  if (q.includes('next class') || q.includes('today schedule') || q.includes('classes today') || q.includes('class today') || q.includes('timetable today')) {
    const today = new Date()
    const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay()
    const todayClasses = MOCK_TIMETABLE
      .filter((t) => t.day_of_week === dayOfWeek && t.section === student.section)
      .sort((a, b) => a.start_time.localeCompare(b.start_time))

    const now = new Date()
    const nowMins = now.getHours() * 60 + now.getMinutes()
    const upcoming = todayClasses.find(cls => {
      const [sh, sm] = cls.start_time.split(':').map(Number)
      return (sh * 60 + sm) >= nowMins
    }) || todayClasses[0]

    let summaryText = ''
    if (todayClasses.length === 0) {
      summaryText = `You have **no classes scheduled today**! Enjoy your free time or use it for revision.`
    } else if (upcoming) {
      summaryText = `Your next class is **${upcoming.subject?.name} (${upcoming.subject?.code})** with **${upcoming.faculty?.profile.name}** at **${formatTime(upcoming.start_time)}** in Room **${upcoming.room}**.\n\n### Full Schedule for Today:\n` +
        todayClasses.map(c => `- **${formatTime(c.start_time)} - ${formatTime(c.end_time)}**: ${c.subject?.name} (${c.room})`).join('\n')
    }

    return {
      toolName: 'get_today_timetable',
      data: todayClasses,
      summaryText
    }
  }

  // 2. Attendance
  if (q.includes('attendance') || q.includes('bunk') || q.includes('shortage')) {
    const records = MOCK_ATTENDANCE.filter(a => a.student_id === studentId)
    const map: Record<string, { total: number; attended: number }> = {}
    records.forEach(a => {
      if (!map[a.subject_id]) map[a.subject_id] = { total: 0, attended: 0 }
      map[a.subject_id].total++
      if (a.status === 'present' || a.status === 'late') map[a.subject_id].attended++
    })

    let totalClasses = 0
    let totalAttended = 0
    const list = Object.entries(map).map(([subId, data]) => {
      totalClasses += data.total
      totalAttended += data.attended
      const pct = Math.round((data.attended / data.total) * 100)
      const sub = MOCK_SUBJECTS.find(s => s.id === subId)
      return {
        name: sub?.name || subId,
        code: sub?.code || '',
        attended: data.attended,
        total: data.total,
        percentage: pct,
        status: getAttendanceStatus(pct)
      }
    })

    const overall = totalClasses ? Math.round((totalAttended / totalClasses) * 100) : 0
    const lowest = [...list].sort((a, b) => a.percentage - b.percentage)[0]

    let summaryText = `Your **overall attendance is ${overall}%** (${totalAttended}/${totalClasses} classes).\n\n`
    if (q.includes('lowest')) {
      summaryText += `Your lowest attendance subject is **${lowest.name} (${lowest.code})** at **${lowest.percentage}%** (${lowest.attended}/${lowest.total} classes).\n\n`
    }

    summaryText += `### Subject Breakdown:\n` +
      list.map(s => `- **${s.name} (${s.code})**: **${s.percentage}%** (${s.attended}/${s.total} classes) ${s.status === 'critical' ? '⚠️ Critical' : s.status === 'warning' ? '⚡ Warning' : '✅ Safe'}`).join('\n')

    return {
      toolName: 'get_student_attendance',
      data: { overall, list },
      summaryText
    }
  }

  // 3. Assignments
  if (q.includes('assignment') || q.includes('homework') || q.includes('submission') || q.includes('due')) {
    const today = new Date()
    const pending = MOCK_ASSIGNMENTS.filter(a => new Date(a.due_date) >= today)
    const overdue = MOCK_ASSIGNMENTS.filter(a => new Date(a.due_date) < today)

    let summaryText = `### Your Current Assignment Status:\n\n`
    if (overdue.length > 0) {
      summaryText += `🚨 **Overdue Tasks (${overdue.length}):**\n` +
        overdue.map(a => `- **${a.title}** (${a.subject?.name}) — Due: ${formatDate(a.due_date)} [Max ${a.max_marks} marks]`).join('\n') + `\n\n`
    }
    if (pending.length > 0) {
      summaryText += `📝 **Pending Tasks Due Soon (${pending.length}):**\n` +
        pending.map(a => `- **${a.title}** (${a.subject?.name}) — Due: **${formatDate(a.due_date)}** [Max ${a.max_marks} marks]`).join('\n')
    } else {
      summaryText += `✅ You have no pending assignments right now!`
    }

    return {
      toolName: 'get_pending_assignments',
      data: { pending, overdue },
      summaryText
    }
  }

  // 4. Placements & Eligibility
  if (q.includes('placement') || q.includes('company') || q.includes('companies') || q.includes('eligible') || q.includes('job') || q.includes('internship') || q.includes('package')) {
    const cgpa = student.cgpa || 8.4
    const eligible = MOCK_PLACEMENTS.filter(p => cgpa >= p.eligibility_criteria.min_cgpa)
    const ineligible = MOCK_PLACEMENTS.filter(p => cgpa < p.eligibility_criteria.min_cgpa)

    let summaryText = `Based on your academic profile (CGPA: **${cgpa}**, Dept: **${student.department?.code || 'CSE'}**, 0 Backlogs), here are your placement opportunities:\n\n`
    summaryText += `### ✅ Eligible Companies (${eligible.length}):\n` +
      eligible.map(p => `- **${p.company?.name}** — Role: **${p.role}** | Package: **₹${p.package_lpa} LPA** | Min CGPA: ${p.eligibility_criteria.min_cgpa} | Deadline: ${formatDate(p.application_deadline)}`).join('\n')

    if (ineligible.length > 0) {
      summaryText += `\n\n### 🔒 Not Eligible (${ineligible.length}):\n` +
        ineligible.map(p => `- **${p.company?.name}** (${p.role}) — Requires CGPA: **${p.eligibility_criteria.min_cgpa}** (Yours: ${cgpa})`).join('\n')
    }

    return {
      toolName: 'get_placement_opportunities',
      data: { eligible, ineligible },
      summaryText
    }
  }

  // 5. Results & CGPA / SGPA
  if (q.includes('result') || q.includes('cgpa') || q.includes('sgpa') || q.includes('grade') || q.includes('marks')) {
    const results = MOCK_RESULTS.filter(r => r.student_id === studentId)
    const cgpa = student.cgpa

    let summaryText = `### Academic Performance Record:\n\n` +
      `- **Cumulative GPA (CGPA):** **${cgpa} / 10.0**\n` +
      `- **Latest Semester:** Semester 5 (SGPA: **8.75**)\n\n` +
      `### Subject Grades (Semester 5):\n` +
      results.map(r => `- **${r.subject?.name} (${r.subject?.code})**: Grade **${r.grade}** (${r.total}/100 marks) | Internal: ${r.internal_marks}, External: ${r.external_marks}`).join('\n')

    return {
      toolName: 'get_student_results',
      data: results,
      summaryText
    }
  }

  // 6. Announcements
  if (q.includes('announcement') || q.includes('notice') || q.includes('news') || q.includes('update')) {
    const recent = MOCK_ANNOUNCEMENTS.slice(0, 3)
    const summaryText = `### Latest College Announcements:\n\n` +
      recent.map(a => `- **[${a.category.toUpperCase()}] ${a.title}** (${formatDate(a.published_at)})\n  _${a.content.slice(0, 140)}..._`).join('\n\n')

    return {
      toolName: 'get_announcements',
      data: recent,
      summaryText
    }
  }

  // 7. Events & Workshops
  if (q.includes('event') || q.includes('fest') || q.includes('cultural') || q.includes('techfest')) {
    const summaryText = `### Upcoming Campus Events:\n\n` +
      MOCK_EVENTS.map(e => `- **${e.title}**\n  📅 Date: ${formatDate(e.event_date)} at ${formatTime(e.event_time)} | 📍 Venue: ${e.venue} | Category: ${e.category} (${e.is_registered ? '✅ Registered' : 'Registration Open'})`).join('\n\n')

    return {
      toolName: 'get_upcoming_events',
      data: MOCK_EVENTS,
      summaryText
    }
  }

  if (q.includes('workshop')) {
    const summaryText = `### Technical Workshops Available:\n\n` +
      MOCK_WORKSHOPS.map(w => `- **${w.title}**\n  Speaker: **${w.speaker}** | Date: ${formatDate(w.workshop_date)} | Duration: ${w.duration_hours} hrs | Seats Left: ${w.total_seats - w.registered_seats}`).join('\n\n')

    return {
      toolName: 'get_workshops',
      data: MOCK_WORKSHOPS,
      summaryText
    }
  }

  // Fallback / General Assistant
  return null
}
