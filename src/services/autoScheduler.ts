import type {
  CourseSyllabusProgress,
  TimetableEntry,
  AutoScheduleSlot,
  AutoScheduleResult,
  LessonPlan,
} from '@/types'

const STANDARD_SLOTS = [
  { start: '09:00', end: '10:00', label: 'Period 1 (09:00 - 10:00)' },
  { start: '10:15', end: '11:15', label: 'Period 2 (10:15 - 11:15)' },
  { start: '11:30', end: '12:30', label: 'Period 3 (11:30 - 12:30)' },
  { start: '13:30', end: '14:30', label: 'Period 4 (13:30 - 14:30)' },
  { start: '14:45', end: '15:45', label: 'Period 5 (14:45 - 15:45)' },
  { start: '16:00', end: '17:00', label: 'Period 6 (16:00 - 17:00)' },
]

const DEFAULT_ROOMS = [
  'Room 402, Block C',
  'Room 301, Block B',
  'Room 105, Block A',
  'Cloud Computing Lab 2',
  'Seminar Hall 1',
  'Advanced AI Lab 1',
]

export const autoScheduler = {
  /**
   * Generates an intelligent, clash-free proposed weekly timetable draft
   * tailored to syllabus progress and faculty availability.
   */
  generateWeeklyDraft(params: {
    courses: CourseSyllabusProgress[]
    facultyId?: string
    facultyName?: string
    section?: string
    academicTerm?: string
    existingSchedule?: TimetableEntry[]
    roomPool?: string[]
  }): AutoScheduleResult {
    const {
      courses,
      facultyId = 'fac-1',
      facultyName = 'Prof. Firdaus',
      section = 'A',
      academicTerm = 'Spring 2026',
      existingSchedule = [],
      roomPool = DEFAULT_ROOMS,
    } = params

    if (!courses || courses.length === 0) {
      return {
        success: false,
        generatedSlots: [],
        totalLecturesScheduled: 0,
        totalWeeklyHours: 0,
        unassignedTopicsCount: 0,
        projectedCompletionWeeks: 0,
        summary: 'No active courses or syllabus records available for auto-scheduling.',
        clashesDetected: [],
      }
    }

    // Sort courses by pending syllabus load (highest pending first)
    const prioritizedCourses = [...courses].sort((a, b) => {
      const aPending = a.pending_topics + a.in_progress_topics
      const bPending = b.pending_topics + b.in_progress_topics
      return bPending - aPending
    })

    const generatedSlots: AutoScheduleSlot[] = []
    const occupiedSlotKeys = new Set<string>()

    // Record existing non-deleted slots
    existingSchedule
      .filter((s) => !s.is_deleted)
      .forEach((s) => {
        occupiedSlotKeys.add(`${s.day_of_week}_${s.start_time}_${s.room}`)
        occupiedSlotKeys.add(`${s.day_of_week}_${s.start_time}_fac_${s.faculty_id}`)
        occupiedSlotKeys.add(`${s.day_of_week}_${s.start_time}_sec_${s.section}`)
      })

    let totalTopicsScheduled = 0
    let totalPendingTopics = 0

    // Schedule lectures for each course across Days 1 (Mon) to 6 (Sat)
    for (const course of prioritizedCourses) {
      const pendingTopics = course.topics.filter((t) => t.status !== 'completed')
      totalPendingTopics += pendingTopics.length

      // Desired weekly lecture count is determined by credit hours (min 3, max 5)
      const weeklySlotsNeeded = Math.min(course.credits || 4, Math.max(3, Math.ceil(pendingTopics.length / 3)))
      let slotsAllocatedForCourse = 0
      let topicPointer = 0

      // Distribute across days 1 to 6
      const dayOrder = [1, 2, 3, 4, 5, 6]
      // Offset start day per course to avoid clustering on Mondays
      const offset = generatedSlots.length % 3
      const shuffledDays = [...dayOrder.slice(offset), ...dayOrder.slice(0, offset)]

      for (const day of shuffledDays) {
        if (slotsAllocatedForCourse >= weeklySlotsNeeded) break

        // Count existing classes for this course on this day
        const existingOnDay = generatedSlots.filter(
          (g) => g.day_of_week === day && g.subject_id === course.subject_id
        ).length
        if (existingOnDay >= 2) continue // Max 2 periods per course per day

        for (const slotDef of STANDARD_SLOTS) {
          // Select room based on subject type
          const isLab = course.subject_code.toLowerCase().includes('l') || course.subject_name.toLowerCase().includes('lab')
          const assignedRoom = isLab ? roomPool[3] || 'Cloud Computing Lab 2' : roomPool[slotsAllocatedForCourse % roomPool.length]

          const roomKey = `${day}_${slotDef.start}_${assignedRoom}`
          const facKey = `${day}_${slotDef.start}_fac_${facultyId}`
          const secKey = `${day}_${slotDef.start}_sec_${section}`

          if (!occupiedSlotKeys.has(roomKey) && !occupiedSlotKeys.has(facKey) && !occupiedSlotKeys.has(secKey)) {
            // Reserve slot
            occupiedSlotKeys.add(roomKey)
            occupiedSlotKeys.add(facKey)
            occupiedSlotKeys.add(secKey)

            const currentTopic = pendingTopics[topicPointer]?.topic || `Module Concepts & Problem Review`

            generatedSlots.push({
              id: `auto-slot-${day}-${slotDef.start.replace(':', '')}-${course.subject_code}`,
              day_of_week: day,
              start_time: slotDef.start,
              end_time: slotDef.end,
              subject_id: course.subject_id,
              subject_code: course.subject_code,
              subject_name: course.subject_name,
              room: assignedRoom,
              section: section,
              faculty_id: facultyId,
              faculty_name: facultyName,
              topic_covered: currentTopic,
              academic_term: academicTerm,
            })

            slotsAllocatedForCourse++
            totalTopicsScheduled++
            topicPointer++
            break // move to next day
          }
        }
      }
    }

    const totalLecturesScheduled = generatedSlots.length
    const totalWeeklyHours = totalLecturesScheduled * 1 // standard 1 hour slots
    const unassignedTopicsCount = Math.max(0, totalPendingTopics - totalTopicsScheduled)
    const projectedCompletionWeeks = totalLecturesScheduled > 0 ? Math.ceil(totalPendingTopics / totalLecturesScheduled) : 0

    return {
      success: true,
      generatedSlots: generatedSlots.sort((a, b) => {
        if (a.day_of_week !== b.day_of_week) return a.day_of_week - b.day_of_week
        return a.start_time.localeCompare(b.start_time)
      }),
      totalLecturesScheduled,
      totalWeeklyHours,
      unassignedTopicsCount,
      projectedCompletionWeeks,
      summary: `Automated engine generated **${totalLecturesScheduled} lecture slots** (${totalWeeklyHours} teaching hours/week). At this distribution, remaining curriculum topics will achieve 100% completion in approx. **${projectedCompletionWeeks} academic weeks**.`,
      clashesDetected: [],
    }
  },
}
