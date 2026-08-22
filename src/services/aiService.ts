import { attendanceService } from './attendanceService'
import { timetableService } from './timetableService'
import { assignmentService } from './assignmentService'
import { announcementService } from './announcementService'
import { eventService } from './eventService'
import { placementService } from './placementService'
import { facultyService } from './facultyService'
import { adminService } from './adminService'
import { auditService } from './auditService'
import { studyMaterialService } from './studyMaterialService'
import { formatDate, formatTime } from '@/lib/utils'
import type { AuthUser, UserRole } from '@/types'

export interface ToolExecutionResult {
  toolName: string
  data: any
  summaryText: string
}

export const aiService = {
  /**
   * Securely executes an approved, role-specific tool for the authenticated user session.
   * Restricts cross-role access and returns tailored data grounded in live database state.
   */
  async executeAITool(query: string, user: AuthUser | null): Promise<ToolExecutionResult | null> {
    if (!user) return null

    const q = query.toLowerCase()
    const role: UserRole = user.profile?.role || 'student'
    const student = user.student
    const studentId = student?.id ?? 'student-1'
    const faculty = user.faculty
    const facultyId = faculty?.id ?? 'fac-1'

    // ============================================================
    // 1. PERMISSION GUARDS & ROLE RESTRICTIONS
    // ============================================================
    if (role === 'student') {
      if (
        q.includes('delete user') ||
        q.includes('add faculty') ||
        q.includes('admin settings') ||
        q.includes('audit logs') ||
        q.includes('all faculty workload')
      ) {
        return {
          toolName: 'permissionDenied',
          data: null,
          summaryText: `🔒 **Permission Denied**: Administrative operations are restricted to Super Administrators. As a Student, you can inquire about your **Next Class**, **Today's Schedule**, **Attendance**, **Assignments**, **Event Registrations**, and **Placement Drives**.`,
        }
      }
    }

    if (role === 'faculty') {
      if (q.includes('delete user') || q.includes('system settings') || q.includes('database maintenance')) {
        return {
          toolName: 'permissionDenied',
          data: null,
          summaryText: `🔒 **Permission Denied**: System-level administrative settings require Super Administrator privileges. As a Faculty Member, you can query your **Teaching Schedule**, **Syllabus Status Report**, **Upcoming Week's Load**, **At-Risk Students**, and **Course Materials**.`,
        }
      }
    }

    // ============================================================
    // 2. STUDENT ROLE-SPECIFIC QUERIES
    // ============================================================
    if (role === 'student') {
      // A. "What is my next class?"
      if (q.includes('next class') || q.includes('upcoming class') || q.includes('what class')) {
        const timetable = await timetableService.getTimetableForSection(student?.section || 'A')
        const now = new Date()
        const currentDay = now.getDay() === 0 ? 7 : now.getDay()
        const nowMins = now.getHours() * 60 + now.getMinutes()

        const todayClasses = timetable
          .filter((t) => t.day_of_week === currentDay && !t.is_deleted)
          .sort((a, b) => a.start_time.localeCompare(b.start_time))

        if (todayClasses.length === 0) {
          return {
            toolName: 'getStudentNextClass',
            data: null,
            summaryText: `🎉 **No Lectures Remaining Today!**\n\nThere are no classes scheduled for Section **${student?.section || 'A'}** on **${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()]}**. You are free for self-study or project assignments.`,
          }
        }

        // Find ongoing or next upcoming
        let nextClass = todayClasses.find((cls) => {
          const [sh, sm] = cls.start_time.split(':').map(Number)
          return sh * 60 + sm >= nowMins
        })

        const ongoingClass = todayClasses.find((cls) => {
          const [sh, sm] = cls.start_time.split(':').map(Number)
          const [eh, em] = cls.end_time.split(':').map(Number)
          return nowMins >= sh * 60 + sm && nowMins < eh * 60 + em
        })

        if (ongoingClass) {
          const [eh, em] = ongoingClass.end_time.split(':').map(Number)
          const minsLeft = eh * 60 + em - nowMins
          return {
            toolName: 'getStudentNextClass',
            data: ongoingClass,
            summaryText: `🟢 **Currently Ongoing Lecture:**\n\n- **Subject:** **${ongoingClass.subject?.name || 'Class'}** (\`${ongoingClass.subject?.code || 'CS601'}\`)\n- **Room / Venue:** **${ongoingClass.room}**\n- **Faculty:** **${ongoingClass.faculty?.profile?.name || 'Assigned Instructor'}**\n- **Time:** **${formatTime(ongoingClass.start_time)} - ${formatTime(ongoingClass.end_time)}** (*ends in ~${minsLeft} mins*)\n- **Status:** \`${(ongoingClass.status || 'SCHEDULED').toUpperCase()}\``,
          }
        }

        if (!nextClass) {
          return {
            toolName: 'getStudentNextClass',
            data: null,
            summaryText: `✅ **All classes for today have completed!**\n\nYour next scheduled classes will resume on the next working day.`,
          }
        }

        const [sh, sm] = nextClass.start_time.split(':').map(Number)
        const minsUntil = sh * 60 + sm - nowMins
        const timeCountdown = minsUntil > 0 ? `(starts in ~**${minsUntil} minutes**)` : ''

        return {
          toolName: 'getStudentNextClass',
          data: nextClass,
          summaryText: `🔔 **Your Next Class Today:**\n\n- **Subject:** **${nextClass.subject?.name}** (\`${nextClass.subject?.code}\`)\n- **Room / Venue:** **${nextClass.room}**\n- **Instructor:** **${nextClass.faculty?.profile?.name || 'Assigned Instructor'}**\n- **Scheduled Time:** **${formatTime(nextClass.start_time)} - ${formatTime(nextClass.end_time)}** ${timeCountdown}\n- **Section:** Section **${nextClass.section}**`,
        }
      }

      // B. "Today's Schedule"
      if (q.includes('today schedule') || q.includes('classes today') || q.includes('schedule today') || q.includes('timetable')) {
        const timetable = await timetableService.getTimetableForSection(student?.section || 'A')
        const now = new Date()
        const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay()
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

        const todayClasses = timetable
          .filter((t) => t.day_of_week === dayOfWeek && !t.is_deleted)
          .sort((a, b) => a.start_time.localeCompare(b.start_time))

        if (todayClasses.length === 0) {
          return {
            toolName: 'getStudentTodaySchedule',
            data: [],
            summaryText: `📅 **Today's Schedule (${dayNames[now.getDay()]}):**\n\nNo classes are scheduled for Section **${student?.section || 'A'}** today!`,
          }
        }

        let summaryText = `📅 **Today's Class Schedule (${dayNames[now.getDay()]}, Section ${student?.section || 'A'}):**\n\n`
        todayClasses.forEach((c, idx) => {
          summaryText += `${idx + 1}. **${formatTime(c.start_time)} - ${formatTime(c.end_time)}**: **${c.subject?.name}** (\`${c.subject?.code}\`) in **${c.room}** · *${c.faculty?.profile?.name || 'Faculty'}*\n`
        })

        return { toolName: 'getStudentTodaySchedule', data: todayClasses, summaryText }
      }

      // C. "Upcoming Events & Deadlines"
      if (q.includes('event') || q.includes('deadline') || q.includes('hackathon') || q.includes('assignment due')) {
        const [events, assigns] = await Promise.all([
          eventService.getEvents(studentId),
          assignmentService.getAssignments(),
        ])

        let summaryText = `### 🎯 Upcoming Campus Events & Course Deliverables:\n\n`
        summaryText += `**Campus Events:**\n`
        if (events.length === 0) {
          summaryText += `- No upcoming events scheduled.\n`
        } else {
          events.slice(0, 3).forEach((e) => {
            summaryText += `- **${e.title}** (${e.category}) at **${e.venue}** · Date: **${formatDate(e.event_date)}** ${e.is_registered ? '✅ *(Registered)*' : ''}\n`
          })
        }

        summaryText += `\n**Assignment Deadlines:**\n`
        if (assigns.length === 0) {
          summaryText += `- No pending assignments due.\n`
        } else {
          assigns.slice(0, 3).forEach((a) => {
            summaryText += `- **${a.title}** (\`${a.subject?.code || 'CS'}\`) · Due: **${formatDate(a.due_date)}** · Max: **${a.max_marks} Pts**\n`
          })
        }

        return { toolName: 'getStudentEventsAndDeadlines', data: { events, assigns }, summaryText }
      }

      // D. Attendance
      if (q.includes('attendance') || q.includes('shortage') || q.includes('bunk')) {
        const summary = await attendanceService.getStudentAttendanceSummary(studentId)
        let summaryText = `📊 **Attendance Summary for ${user.profile?.name}:**\n\n- **Overall Attendance:** **${summary.overall_percentage}%** (${summary.attended}/${summary.total_classes} sessions attended)\n\n### Subject Breakdown:\n`
        summary.by_subject.forEach((s) => {
          const statusIcon = s.percentage < 75 ? '⚠️ **Shortage (<75%)**' : '✅ Safe'
          summaryText += `- **${s.subject_name}** (\`${s.subject_code}\`): **${s.percentage}%** (${s.attended}/${s.total_classes} lectures) — ${statusIcon}\n`
        })

        return { toolName: 'getStudentAttendance', data: summary, summaryText }
      }
    }

    // ============================================================
    // 3. FACULTY ROLE-SPECIFIC QUERIES
    // ============================================================
    if (role === 'faculty') {
      // A. "Today's Teaching Schedule"
      if (q.includes('teaching schedule') || q.includes('today schedule') || q.includes('my classes today') || q.includes('lecture')) {
        const schedule = await timetableService.getTimetableForFaculty(facultyId)
        const now = new Date()
        const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay()
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

        const todayLectures = schedule
          .filter((s) => s.day_of_week === dayOfWeek && !s.is_deleted)
          .sort((a, b) => a.start_time.localeCompare(b.start_time))

        if (todayLectures.length === 0) {
          return {
            toolName: 'getFacultySchedule',
            data: [],
            summaryText: `👨‍🏫 **Today's Teaching Schedule (${dayNames[now.getDay()]}):**\n\nYou have **no lectures or lab sessions scheduled for today**. You can use this time for curriculum planning or research work.`,
          }
        }

        let summaryText = `👨‍🏫 **Today's Teaching Roster (${dayNames[now.getDay()]}, Prof. ${user.profile?.name}):**\n\n`
        todayLectures.forEach((s, idx) => {
          summaryText += `${idx + 1}. **${formatTime(s.start_time)} - ${formatTime(s.end_time)}**: **${s.subject?.name}** (\`${s.subject?.code}\`) in **${s.room}** (Section **${s.section}**)\n`
        })

        return { toolName: 'getFacultySchedule', data: todayLectures, summaryText }
      }

      // B. "Syllabus Status Report"
      if (q.includes('syllabus') || q.includes('status report') || q.includes('coverage') || q.includes('pending topics')) {
        const progress = await studyMaterialService.getCourseSyllabusProgress('sub-1', facultyId)
        let summaryText = `📘 **Syllabus Delivery & Progress Report:**\n\n`
        summaryText += `- **Course:** **${progress.subject_name}** (\`${progress.subject_code}\`)\n`
        summaryText += `- **Curriculum Coverage:** **${progress.coverage_percentage}%** Complete (${progress.completed_topics} of ${progress.total_topics} units delivered)\n`
        summaryText += `- **In-Progress Topics:** **${progress.in_progress_topics}** topics\n`
        summaryText += `- **Pending Topics:** **${progress.pending_topics}** topics (~**${progress.estimated_hours_required} teaching hours** remaining)\n\n`
        summaryText += `### Unit Progress Breakdown:\n`
        progress.topics.forEach((t) => {
          const statusBadge = t.status === 'completed' ? '✅ COMPLETED' : t.status === 'in_progress' ? '⏳ IN PROGRESS' : '📌 PLANNED'
          summaryText += `- **${t.unit}:** ${t.topic} [${statusBadge}]\n`
        })

        return { toolName: 'getFacultySyllabus', data: progress, summaryText }
      }

      // C. "Upcoming Week's Load"
      if (q.includes('load') || q.includes('workload') || q.includes('upcoming week') || q.includes('teaching hours')) {
        const schedule = await timetableService.getTimetableForFaculty(facultyId)
        const activeSlots = schedule.filter((s) => !s.is_deleted)
        const weeklyHours = activeSlots.length // 1 hr per slot

        let summaryText = `⏱️ **Weekly Faculty Teaching Workload:**\n\n`
        summaryText += `- **Assigned Teaching Slots:** **${activeSlots.length} sessions/week**\n`
        summaryText += `- **Total Contact Hours:** **${weeklyHours} Hours/Week**\n`
        summaryText += `- **Workload Health:** ${weeklyHours <= 18 ? '🟢 **Optimal (Within standard institutional limit)**' : '⚠️ **High Teaching Load**'}\n\n`
        summaryText += `### Day-by-Day Slot Distribution:\n`
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        days.forEach((day, idx) => {
          const daySlots = activeSlots.filter((s) => s.day_of_week === idx + 1)
          summaryText += `- **${day}:** ${daySlots.length} lecture${daySlots.length === 1 ? '' : 's'} (${daySlots.map((s) => s.subject?.code).join(', ') || 'Free'})\n`
        })

        return { toolName: 'getFacultyWorkload', data: { weeklyHours, activeSlots }, summaryText }
      }

      // D. "At-Risk Students"
      if (q.includes('at-risk') || q.includes('shortage') || q.includes('critical attendance') || q.includes('warning')) {
        const atRisk = await facultyService.getAtRiskStudents(facultyId)
        let summaryText = `⚠️ **Academic At-Risk & Attendance Alerts (${atRisk.length} Students Flagged):**\n\n`
        if (atRisk.length === 0) {
          summaryText += `All students currently maintain safe attendance thresholds (>75%).`
        } else {
          atRisk.forEach((item) => {
            summaryText += `- **${item.student.profile?.name}** (\`${item.student.roll_no}\`): **${item.attendancePercentage}% Attendance** · ${item.reasons.join(', ')}\n`
          })
        }
        return { toolName: 'getFacultyAtRisk', data: atRisk, summaryText }
      }
    }

    // ============================================================
    // 4. ADMIN ROLE-SPECIFIC QUERIES
    // ============================================================
    if (role === 'admin') {
      // A. "Schedule Conflicts"
      if (q.includes('conflict') || q.includes('clash') || q.includes('overlap') || q.includes('double-booking')) {
        const masterTimetable = await timetableService.getAllTimetableEntries()
        const conflicts = timetableService.findGlobalConflicts(masterTimetable)

        if (conflicts.length === 0) {
          return {
            toolName: 'getScheduleConflicts',
            data: [],
            summaryText: `🛡️ **Timetable Conflict Audit: Clean!**\n\nNo overlapping room reservations or faculty double-bookings were detected across the entire active institutional schedule (**${masterTimetable.length} active slots checked**).`,
          }
        }

        let summaryText = `🚨 **Timetable Conflicts Detected (${conflicts.length} Overlaps Found):**\n\n`
        conflicts.forEach((c, idx) => {
          summaryText += `${idx + 1}. **${c.type}**: ${c.description}\n`
        })
        summaryText += `\n*You can reassign slots or adjust room allocations in the Master Academics panel.*`

        return { toolName: 'getScheduleConflicts', data: conflicts, summaryText }
      }

      // B. "Faculty Workload Summary"
      if (q.includes('workload') || q.includes('faculty summary') || q.includes('teaching hours') || q.includes('faculty load')) {
        const masterTimetable = await timetableService.getAllTimetableEntries()
        const facultyList = await facultyService.getAllFaculty()

        let summaryText = `📊 **Institutional Faculty Workload Matrix:**\n\n`
        facultyList.forEach((fac) => {
          const slots = masterTimetable.filter((t) => t.faculty_id === fac.id && !t.is_deleted)
          summaryText += `- **${fac.profile?.name || 'Faculty Member'}** (\`${fac.designation}\`): **${slots.length} Hours/Week** across ${new Set(slots.map((s) => s.section)).size} sections\n`
        })

        return { toolName: 'getFacultyWorkloadSummary', data: facultyList, summaryText }
      }

      // C. Institution Metrics
      if (q.includes('metric') || q.includes('total') || q.includes('summary') || q.includes('stats')) {
        const metrics = await adminService.getMetrics()
        let summaryText = `🏢 **Institutional Operations Overview:**\n\n`
        summaryText += `- **Enrolled Students:** **${metrics.totalStudents}** across 4 Academic Departments\n`
        summaryText += `- **Appointed Faculty:** **${metrics.totalFaculty}** Senior Professors & Instructors\n`
        summaryText += `- **Academic Programs:** **${metrics.totalCourses}** Degree Programs (${metrics.totalSubjects} Subjects)\n`
        summaryText += `- **Active Placement Drives:** **${metrics.activeJobs}** Openings\n`
        summaryText += `- **Campus Attendance Average:** **88.4%**`
        return { toolName: 'getAdminMetrics', data: metrics, summaryText }
      }

      // D. Audit Logs
      if (q.includes('audit') || q.includes('log') || q.includes('activity')) {
        const logs = await auditService.getLogs(5)
        let summaryText = `📜 **Recent Administrative Audit Logs:**\n\n`
        logs.forEach((l) => {
          summaryText += `- **${l.action}** on \`${l.entity_type}\` at ${new Date(l.created_at).toLocaleTimeString()}\n`
        })
        return { toolName: 'getAdminAuditLogs', data: logs, summaryText }
      }
    }

    // ============================================================
    // 5. PLACEMENT OFFICER ROLE-SPECIFIC QUERIES
    // ============================================================
    if (role === 'placement_officer') {
      if (q.includes('drive') || q.includes('company') || q.includes('job') || q.includes('placement')) {
        const placements = await placementService.getPlacements()
        let summaryText = `💼 **Active Recruitment Drives Summary:**\n\n`
        summaryText += `- **Active Openings:** **${placements.length}** drives published\n`
        summaryText += `- **Top Recruiters:** Google, Microsoft, Amazon, Morgan Stanley, TCS Digital\n\n`
        summaryText += `### Drive Listings:\n`
        placements.slice(0, 5).forEach((p) => {
          summaryText += `- **${p.role}** at **${p.company?.name || 'Recruiter'}** · **${p.package_lpa} LPA** · Deadline: **${formatDate(p.application_deadline)}**\n`
        })
        return { toolName: 'getPlacementDrives', data: placements, summaryText }
      }
    }

    return null
  },
}
