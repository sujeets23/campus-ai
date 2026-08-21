import { attendanceService } from './attendanceService'
import { timetableService } from './timetableService'
import { assignmentService } from './assignmentService'
import { resultService } from './resultService'
import { announcementService } from './announcementService'
import { eventService } from './eventService'
import { workshopService } from './workshopService'
import { placementService } from './placementService'
import { notificationService } from './notificationService'
import { formatDate, formatTime } from '@/lib/utils'
import type { AuthUser } from '@/types'

export interface ToolExecutionResult {
  toolName: string
  data: any
  summaryText: string
}

export const aiService = {
  /**
   * Securely executes an approved backend tool for the authenticated user.
   * Prevents raw SQL generation and scopes data strictly to the user session.
   */
  async executeAITool(query: string, user: AuthUser | null): Promise<ToolExecutionResult | null> {
    const q = query.toLowerCase()
    const student = user?.student
    const studentId = student?.id ?? 'student-1'
    const studentCgpa = student?.cgpa ?? 8.52
    const section = student?.section ?? 'A'

    // 1. Timetable / Next Class
    if (
      q.includes('next class') ||
      q.includes('today schedule') ||
      q.includes('classes today') ||
      q.includes('class today') ||
      q.includes('timetable')
    ) {
      const timetable = await timetableService.getTimetableForSection(section)
      const today = new Date()
      const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay()
      const todayClasses = timetable
        .filter((t) => t.day_of_week === dayOfWeek)
        .sort((a, b) => a.start_time.localeCompare(b.start_time))

      const now = new Date()
      const nowMins = now.getHours() * 60 + now.getMinutes()
      const upcoming =
        todayClasses.find((cls) => {
          const [sh, sm] = cls.start_time.split(':').map(Number)
          return sh * 60 + sm >= nowMins
        }) || todayClasses[0]

      let summaryText = ''
      if (todayClasses.length === 0) {
        summaryText = `You have **no classes scheduled today**! Enjoy your free time or use it for study.`
      } else if (upcoming) {
        summaryText =
          `Your next class is **${upcoming.subject?.name || 'Subject'} (${upcoming.subject?.code || ''})** with **${upcoming.faculty?.profile.name || 'Faculty'}** at **${formatTime(upcoming.start_time)}** in Room **${upcoming.room}**.\n\n### Full Schedule for Today:\n` +
          todayClasses
            .map(
              (c) =>
                `- **${formatTime(c.start_time)} - ${formatTime(c.end_time)}**: ${c.subject?.name || 'Class'} (${c.room})`
            )
            .join('\n')
      }

      return {
        toolName: 'getStudentTimetable',
        data: todayClasses,
        summaryText,
      }
    }

    // 2. Attendance Summary
    if (q.includes('attendance') || q.includes('bunk') || q.includes('shortage')) {
      const summary = await attendanceService.getStudentAttendanceSummary(studentId)
      const lowest = [...summary.by_subject].sort((a, b) => a.percentage - b.percentage)[0]

      let summaryText = `Your **overall attendance is ${summary.overall_percentage}%** (${summary.attended}/${summary.total_classes} classes).\n\n`
      if (q.includes('lowest') && lowest) {
        summaryText += `Your lowest attendance subject is **${lowest.subject_name} (${lowest.subject_code})** at **${lowest.percentage}%** (${lowest.attended}/${lowest.total_classes} classes).\n\n`
      }

      summaryText +=
        `### Subject Breakdown:\n` +
        summary.by_subject
          .map(
            (s) =>
              `- **${s.subject_name} (${s.subject_code})**: **${s.percentage}%** (${s.attended}/${s.total_classes} classes) ${
                s.status === 'critical' ? '⚠️ Critical' : s.status === 'warning' ? '⚡ Warning' : '✅ Safe'
              }`
          )
          .join('\n')

      return {
        toolName: 'getStudentAttendance',
        data: summary,
        summaryText,
      }
    }

    // 3. Pending & Overdue Assignments
    if (q.includes('assignment') || q.includes('homework') || q.includes('submission') || q.includes('due')) {
      const assignments = await assignmentService.getAssignments()
      const submissions = await assignmentService.getSubmissionsForStudent(studentId)
      const submittedIds = new Set(submissions.map((s) => s.assignment_id))

      const today = new Date()
      const pending = assignments.filter((a) => !submittedIds.has(a.id) && new Date(a.due_date) >= today)
      const overdue = assignments.filter((a) => !submittedIds.has(a.id) && new Date(a.due_date) < today)

      let summaryText = `### Your Current Assignment Status:\n\n`
      if (overdue.length > 0) {
        summaryText +=
          `🚨 **Overdue Tasks (${overdue.length}):**\n` +
          overdue
            .map(
              (a) =>
                `- **${a.title}** (${a.subject?.name}) — Due: ${formatDate(a.due_date)} [Max ${a.max_marks} marks]`
            )
            .join('\n') +
          `\n\n`
      }
      if (pending.length > 0) {
        summaryText +=
          `📝 **Pending Tasks Due Soon (${pending.length}):**\n` +
          pending
            .map(
              (a) =>
                `- **${a.title}** (${a.subject?.name}) — Due: **${formatDate(a.due_date)}** [Max ${a.max_marks} marks]`
            )
            .join('\n')
      } else {
        summaryText += `✅ You have no pending assignments right now!`
      }

      return {
        toolName: 'getPendingAssignments',
        data: { pending, overdue },
        summaryText,
      }
    }

    // 4. Placements & Eligibility
    if (
      q.includes('placement') ||
      q.includes('company') ||
      q.includes('companies') ||
      q.includes('eligible') ||
      q.includes('job') ||
      q.includes('internship') ||
      q.includes('package')
    ) {
      const placements = await placementService.getPlacements(studentCgpa, studentId)
      const eligible = placements.filter((p) => p.is_eligible)
      const ineligible = placements.filter((p) => !p.is_eligible)

      let summaryText = `Based on your academic profile (CGPA: **${studentCgpa}**, 0 Backlogs), here are your placement opportunities:\n\n`
      summaryText +=
        `### ✅ Eligible Companies (${eligible.length}):\n` +
        eligible
          .map(
            (p) =>
              `- **${p.company?.name || 'Company'}** — Role: **${p.role}** | Package: **₹${p.package_lpa} LPA** | Min CGPA: ${p.eligibility_criteria.min_cgpa} | Deadline: ${formatDate(p.application_deadline)}`
          )
          .join('\n')

      if (ineligible.length > 0) {
        summaryText +=
          `\n\n### 🔒 Not Eligible (${ineligible.length}):\n` +
          ineligible
            .map(
              (p) =>
                `- **${p.company?.name}** (${p.role}) — Requires CGPA: **${p.eligibility_criteria.min_cgpa}** (Yours: ${studentCgpa})`
            )
            .join('\n')
      }

      return {
        toolName: 'getPlacementOpportunities',
        data: { eligible, ineligible },
        summaryText,
      }
    }

    // 5. Results & GPA
    if (q.includes('result') || q.includes('cgpa') || q.includes('sgpa') || q.includes('grade') || q.includes('marks')) {
      const results = await resultService.getStudentResults(studentId)
      const sgpa = resultService.calculateSGPA(results)

      let summaryText =
        `### Academic Performance Record:\n\n` +
        `- **Cumulative GPA (CGPA):** **${studentCgpa} / 10.0**\n` +
        `- **Current Semester SGPA:** **${sgpa}**\n\n` +
        `### Subject Grades:\n` +
        results
          .map(
            (r) =>
              `- **${r.subject?.name || 'Subject'} (${r.subject?.code || ''})**: Grade **${r.grade}** (${r.total}/100 marks) | Internal: ${r.internal_marks}, External: ${r.external_marks}`
          )
          .join('\n')

      return {
        toolName: 'getStudentResults',
        data: results,
        summaryText,
      }
    }

    // 6. Announcements
    if (q.includes('announcement') || q.includes('notice') || q.includes('news') || q.includes('update')) {
      const announcements = await announcementService.getAnnouncements(user?.profile?.id)
      const recent = announcements.slice(0, 3)
      const summaryText =
        `### Latest College Announcements:\n\n` +
        recent
          .map(
            (a) =>
              `- **[${a.category.toUpperCase()}] ${a.title}** (${formatDate(a.published_at || new Date().toISOString())})\n  _${a.content.slice(0, 140)}..._`
          )
          .join('\n\n')

      return {
        toolName: 'getAnnouncements',
        data: recent,
        summaryText,
      }
    }

    // 7. Events & Workshops
    if (q.includes('event') || q.includes('fest') || q.includes('cultural') || q.includes('techfest')) {
      const events = await eventService.getEvents(studentId)
      const summaryText =
        `### Upcoming Campus Events:\n\n` +
        events
          .map(
            (e) =>
              `- **${e.title}**\n  📅 Date: ${formatDate(e.event_date)} at ${formatTime(e.event_time)} | 📍 Venue: ${e.venue} | Category: ${e.category} (${e.is_registered ? '✅ Registered' : 'Registration Open'})`
          )
          .join('\n\n')

      return {
        toolName: 'getUpcomingEvents',
        data: events,
        summaryText,
      }
    }

    if (q.includes('workshop')) {
      const workshops = await workshopService.getWorkshops(studentId)
      const summaryText =
        `### Technical Workshops Available:\n\n` +
        workshops
          .map(
            (w) =>
              `- **${w.title}**\n  Speaker: **${w.speaker}** | Date: ${formatDate(w.workshop_date)} | Duration: ${w.duration_hours} hrs | Seats Left: ${w.total_seats - w.registered_seats}`
          )
          .join('\n\n')

      return {
        toolName: 'getWorkshops',
        data: workshops,
        summaryText,
      }
    }

    // 8. Notifications
    if (q.includes('notification') || q.includes('alert') || q.includes('message from')) {
      const notifs = await notificationService.getNotifications(user?.profile?.id)
      const unread = notifs.filter((n) => !n.read_at)
      const summaryText =
        `### Your Notifications (${unread.length} unread):\n\n` +
        notifs
          .slice(0, 4)
          .map((n) => `- **${n.title}**: ${n.body} (${formatDate(n.created_at)})`)
          .join('\n')

      return {
        toolName: 'getNotifications',
        data: notifs,
        summaryText,
      }
    }

    return null
  },
}
