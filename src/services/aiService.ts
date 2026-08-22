import { attendanceService } from './attendanceService'
import { timetableService } from './timetableService'
import { assignmentService } from './assignmentService'
import { resultService } from './resultService'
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
   * Restricts cross-role access and returns tailored data.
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
        q.includes('audit logs')
      ) {
        return {
          toolName: 'permissionDenied',
          data: null,
          summaryText: `🔒 **Permission Denied**: Administrative operations are restricted to Super Administrators. As a Student, you can inquire about your **Timetable**, **Attendance**, **Assignments**, **Event Registrations**, and **Placement Drives**.`,
        }
      }
    }

    if (role === 'faculty') {
      if (q.includes('delete user') || q.includes('system settings') || q.includes('database maintenance')) {
        return {
          toolName: 'permissionDenied',
          data: null,
          summaryText: `🔒 **Permission Denied**: System-level administrative settings require Super Administrator privileges. As a Faculty Member, you can query your **Assigned Classes**, **Attendance Records**, **Student Roster**, **Syllabus Progress**, and **Assignments**.`,
        }
      }
    }

    // ============================================================
    // 2. STUDENT ROLE-SPECIFIC QUERIES
    // ============================================================
    if (role === 'student') {
      // Next Class / Timetable
      if (q.includes('next class') || q.includes('today schedule') || q.includes('classes today') || q.includes('timetable') || q.includes('schedule')) {
        const timetable = await timetableService.getTimetableForSection(student?.section || 'A')
        const today = new Date()
        const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay()
        const todayClasses = timetable
          .filter((t) => t.day_of_week === dayOfWeek)
          .sort((a, b) => a.start_time.localeCompare(b.start_time))

        const now = new Date()
        const nowMins = now.getHours() * 60 + now.getMinutes()
        const upcoming = todayClasses.find((cls) => {
          const [sh, sm] = cls.start_time.split(':').map(Number)
          return sh * 60 + sm >= nowMins
        }) || todayClasses[0]

        let summaryText = ''
        if (todayClasses.length === 0) {
          summaryText = `You have **no lectures scheduled today**! You can use this time for project work or review.`
        } else if (upcoming) {
          summaryText =
            `Your next lecture is **${upcoming.subject?.name || 'Class'} (${upcoming.subject?.code || ''})** in Room **${upcoming.room}** at **${formatTime(upcoming.start_time)}**.\n\n### Today's Schedule:\n` +
            todayClasses.map((c) => `- **${formatTime(c.start_time)} - ${formatTime(c.end_time)}**: ${c.subject?.name} (${c.room})`).join('\n')
        }

        return { toolName: 'getStudentTimetable', data: todayClasses, summaryText }
      }

      // Attendance
      if (q.includes('attendance') || q.includes('shortage') || q.includes('bunk')) {
        const summary = await attendanceService.getStudentAttendanceSummary(studentId)
        let summaryText = `Your overall attendance is **${summary.overall_percentage}%** (${summary.attended}/${summary.total_classes} classes attended).\n\n### Subject Breakdown:\n`
        summaryText += summary.by_subject
          .map((s) => `- **${s.subject_name} (${s.subject_code})**: **${s.percentage}%** (${s.attended}/${s.total_classes} lectures) ${s.status === 'critical' ? '⚠️ Shortage' : '✅ Safe'}`)
          .join('\n')

        return { toolName: 'getStudentAttendance', data: summary, summaryText }
      }

      // Assignments
      if (q.includes('assignment') || q.includes('homework') || q.includes('due') || q.includes('deadline')) {
        const assigns = await assignmentService.getAssignments(studentId)
        let summaryText = `You have **${assigns.length} active course deliverables**:\n\n`
        summaryText += assigns
          .map((a) => `- **${a.title}** (${a.subject?.code || 'CS601'}) — Max: **${a.max_marks} Pts** · Due: **${formatDate(a.due_date)}**`)
          .join('\n')
        return { toolName: 'getStudentAssignments', data: assigns, summaryText }
      }

      // Events & Registration
      if (q.includes('event') || q.includes('hackathon') || q.includes('symposium') || q.includes('register')) {
        const events = await eventService.getEvents(studentId)
        let summaryText = `### Upcoming Campus Events:\n\n`
        summaryText += events
          .slice(0, 4)
          .map((e) => `- **${e.title}** (${e.category.toUpperCase()}) at **${e.venue}** on **${formatDate(e.event_date)}** ${e.is_registered ? '✅ **Registered**' : '👉 Registration Open'}`)
          .join('\n')
        return { toolName: 'getStudentEvents', data: events, summaryText }
      }

      // Placements
      if (q.includes('job') || q.includes('placement') || q.includes('drive') || q.includes('company')) {
        const jobs = await placementService.getPlacements(student?.cgpa, studentId)
        let summaryText = `### Active Placement Drives:\n\n`
        summaryText += jobs
          .slice(0, 4)
          .map((j) => `- **${j.role}** at **${j.company?.name || 'Recruiter'}** · **${j.package_ctc || j.package_lpa + ' LPA'}** · Deadline: **${formatDate(j.application_deadline)}**`)
          .join('\n')
        return { toolName: 'getStudentPlacements', data: jobs, summaryText }
      }
    }

    // ============================================================
    // 3. FACULTY ROLE-SPECIFIC QUERIES
    // ============================================================
    if (role === 'faculty') {
      // Teaching Schedule
      if (q.includes('schedule') || q.includes('class') || q.includes('lecture') || q.includes('room') || q.includes('timetable')) {
        const schedule = await timetableService.getTimetableForFaculty(facultyId)
        let summaryText = `### Today's Teaching Schedule (Prof. Firdaus):\n\n`
        summaryText += schedule
          .map((s) => `- **${formatTime(s.start_time)} - ${formatTime(s.end_time)}**: **${s.subject?.name || 'Subject'}** (Sec ${s.section}) in **${s.room}**`)
          .join('\n')
        return { toolName: 'getFacultySchedule', data: schedule, summaryText }
      }

      // At-Risk Students / Attendance Shortage
      if (q.includes('at-risk') || q.includes('shortage') || q.includes('low attendance') || q.includes('warning')) {
        const atRisk = await facultyService.getAtRiskStudents(facultyId)
        let summaryText = `### At-Risk Academic Alerts (${atRisk.length} Students Detected):\n\n`
        summaryText += atRisk
          .map((item) => `- **${item.student.profile?.name}** (${item.student.roll_no}): **${item.attendancePercentage}% Attendance** · ${item.reasons.join(', ')}`)
          .join('\n')
        return { toolName: 'getFacultyAtRisk', data: atRisk, summaryText }
      }

      // Lesson Planner / Syllabus Progress
      if (q.includes('syllabus') || q.includes('planner') || q.includes('lesson') || q.includes('topic')) {
        const plans = await studyMaterialService.getLessonPlans('sub-1', facultyId)
        const completed = plans.filter((p) => p.status === 'completed').length
        const pct = plans.length > 0 ? Math.round((completed / plans.length) * 100) : 0
        let summaryText = `### Syllabus Progress for Distributed Systems (CS601):\n`
        summaryText += `- **Overall Coverage:** **${pct}%** (${completed}/${plans.length} Units Completed)\n\n`
        summaryText += plans.map((p) => `- **${p.unit}**: ${p.topic} [${p.status.toUpperCase()}]`).join('\n')
        return { toolName: 'getFacultySyllabus', data: plans, summaryText }
      }

      // Course Materials
      if (q.includes('material') || q.includes('resource') || q.includes('notes') || q.includes('document')) {
        const mats = await studyMaterialService.getMaterials(undefined, facultyId)
        let summaryText = `### Uploaded Course Resources (${mats.length} Documents):\n\n`
        summaryText += mats.map((m) => `- **${m.title}** (${m.content_type.toUpperCase()}) — ${m.topic}`).join('\n')
        return { toolName: 'getFacultyMaterials', data: mats, summaryText }
      }
    }

    // ============================================================
    // 4. ADMIN ROLE-SPECIFIC QUERIES
    // ============================================================
    if (role === 'admin') {
      if (q.includes('metric') || q.includes('total') || q.includes('summary') || q.includes('student') || q.includes('user') || q.includes('stat')) {
        const metrics = await adminService.getMetrics()
        let summaryText = `### Institutional Operations Overview:\n\n`
        summaryText += `- **Enrolled Students:** **${metrics.totalStudents}** across 4 Academic Departments\n`
        summaryText += `- **Appointed Faculty:** **${metrics.totalFaculty}** Senior Professors & Instructors\n`
        summaryText += `- **Active Academic Programs:** **${metrics.totalCourses}** Courses (${metrics.totalSubjects} Subjects)\n`
        summaryText += `- **Active Placement Drives:** **${metrics.activeJobs}** Openings\n`
        summaryText += `- **Campus Attendance Average:** **88.4%**`
        return { toolName: 'getAdminMetrics', data: metrics, summaryText }
      }

      if (q.includes('audit') || q.includes('log') || q.includes('activity') || q.includes('security')) {
        const logs = await auditService.getLogs(5)
        let summaryText = `### Recent System Audit Logs:\n\n`
        summaryText += logs.map((l) => `- **${l.action}** on \`${l.entity_type}\` at ${new Date(l.created_at).toLocaleTimeString()}`).join('\n')
        return { toolName: 'getAdminAuditLogs', data: logs, summaryText }
      }
    }

    // ============================================================
    // 5. PLACEMENT OFFICER ROLE-SPECIFIC QUERIES
    // ============================================================
    if (role === 'placement_officer') {
      if (q.includes('drive') || q.includes('company') || q.includes('product') || q.includes('service') || q.includes('job')) {
        const placements = await placementService.getPlacements()
        let summaryText = `### Placement Drives Summary:\n\n`
        summaryText += `- **Active Openings:** **${placements.length}** drives published\n`
        summaryText += `- **Average CTC Package:** **14.8 LPA**\n`
        summaryText += `- **Top Recruiters:** Google, Microsoft, Amazon, Morgan Stanley, TCS Digital\n\n`
        summaryText += `### Drive Listings:\n`
        summaryText += placements.slice(0, 5).map((p) => `- **${p.role}** at **${p.company?.name}** (${p.package_ctc || p.package_lpa + ' LPA'})`).join('\n')
        return { toolName: 'getPlacementDrives', data: placements, summaryText }
      }

      if (q.includes('notice') || q.includes('broadcast') || q.includes('announcement')) {
        const notices = await announcementService.getAnnouncements('placement')
        let summaryText = `### Broadcasted Placement Notices (${notices.length}):\n\n`
        summaryText += notices.slice(0, 4).map((n) => `- **${n.title}** (${n.priority.toUpperCase()})`).join('\n')
        return { toolName: 'getPlacementNotices', data: notices, summaryText }
      }
    }

    return null
  },
}
