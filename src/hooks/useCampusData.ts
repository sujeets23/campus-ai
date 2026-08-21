import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { attendanceService } from '@/services/attendanceService'
import { timetableService } from '@/services/timetableService'
import { assignmentService } from '@/services/assignmentService'
import { resultService } from '@/services/resultService'
import { announcementService } from '@/services/announcementService'
import { eventService } from '@/services/eventService'
import { workshopService } from '@/services/workshopService'
import { activityService } from '@/services/activityService'
import { messageService } from '@/services/messageService'
import { placementService } from '@/services/placementService'
import { notificationService } from '@/services/notificationService'
import { adminService } from '@/services/adminService'
import { departmentService } from '@/services/departmentService'

// 1. Attendance Hooks
export function useAttendanceSummary(studentId: string) {
  return useQuery({
    queryKey: ['attendanceSummary', studentId],
    queryFn: () => attendanceService.getStudentAttendanceSummary(studentId),
    staleTime: 1000 * 60 * 5,
  })
}

export function useAttendanceRecords(studentId: string) {
  return useQuery({
    queryKey: ['attendanceRecords', studentId],
    queryFn: () => attendanceService.getStudentAttendanceRecords(studentId),
    staleTime: 1000 * 60 * 5,
  })
}

// 2. Timetable Hooks
export function useTimetable(section: string) {
  return useQuery({
    queryKey: ['timetable', section],
    queryFn: () => timetableService.getTimetableForSection(section),
    staleTime: 1000 * 60 * 10,
  })
}

export function useFacultyTimetable(facultyId: string) {
  return useQuery({
    queryKey: ['facultyTimetable', facultyId],
    queryFn: () => timetableService.getTimetableForFaculty(facultyId),
    staleTime: 1000 * 60 * 10,
  })
}

// 3. Subjects & Department Hooks
export function useSubjects(courseId?: string) {
  return useQuery({
    queryKey: ['subjects', courseId],
    queryFn: () => departmentService.getSubjects(courseId),
    staleTime: 1000 * 60 * 10,
  })
}

// 4. Assignment Hooks
export function useAssignments() {
  return useQuery({
    queryKey: ['assignments'],
    queryFn: () => assignmentService.getAssignments(),
    staleTime: 1000 * 60 * 3,
  })
}

export function useSubmissions(studentId: string) {
  return useQuery({
    queryKey: ['submissions', studentId],
    queryFn: () => assignmentService.getSubmissionsForStudent(studentId),
    staleTime: 1000 * 60 * 3,
  })
}

export function useAllSubmissions(assignmentId?: string) {
  return useQuery({
    queryKey: ['allSubmissions', assignmentId],
    queryFn: () => assignmentService.getAllSubmissions(assignmentId),
    staleTime: 1000 * 60 * 3,
  })
}

export function useCreateAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      subject_id: string
      faculty_id: string
      title: string
      description: string
      max_marks: number
      due_date: string
      attachment_url?: string
    }) => assignmentService.createAssignment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
    },
  })
}

export function useSubmitAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ assignmentId, studentId, fileUrl }: { assignmentId: string; studentId: string; fileUrl?: string }) =>
      assignmentService.submitAssignment(assignmentId, studentId, fileUrl),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['submissions', variables.studentId] })
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
    },
  })
}

export function useGradeSubmission() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ submissionId, marks, feedback }: { submissionId: string; marks: number; feedback?: string }) =>
      assignmentService.gradeSubmission(submissionId, marks, feedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allSubmissions'] })
      queryClient.invalidateQueries({ queryKey: ['submissions'] })
    },
  })
}

// 5. Result Hooks
export function useResults(studentId: string) {
  return useQuery({
    queryKey: ['results', studentId],
    queryFn: () => resultService.getStudentResults(studentId),
    staleTime: 1000 * 60 * 10,
  })
}

// 6. Announcement Hooks
export function useAnnouncements(userId?: string) {
  return useQuery({
    queryKey: ['announcements', userId],
    queryFn: () => announcementService.getAnnouncements(userId),
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof announcementService.createAnnouncement>[0]) =>
      announcementService.createAnnouncement(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] })
    },
  })
}

export function useMarkAnnouncementRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ announcementId, userId }: { announcementId: string; userId: string }) =>
      announcementService.markAsRead(announcementId, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['announcements', variables.userId] })
    },
  })
}

// 7. Event Hooks
export function useEvents(studentId?: string) {
  return useQuery({
    queryKey: ['events', studentId],
    queryFn: () => eventService.getEvents(studentId),
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof eventService.createEvent>[0]) =>
      eventService.createEvent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] })
    },
  })
}

export function useRegisterEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ eventId, studentId }: { eventId: string; studentId: string }) =>
      eventService.registerForEvent(eventId, studentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['events', variables.studentId] })
    },
  })
}

export function useCancelEventRegistration() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ eventId, studentId }: { eventId: string; studentId: string }) =>
      eventService.cancelRegistration(eventId, studentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['events', variables.studentId] })
    },
  })
}

// 8. Workshop Hooks
export function useWorkshops(studentId?: string) {
  return useQuery({
    queryKey: ['workshops', studentId],
    queryFn: () => workshopService.getWorkshops(studentId),
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateWorkshop() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof workshopService.createWorkshop>[0]) =>
      workshopService.createWorkshop(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshops'] })
    },
  })
}

export function useRegisterWorkshop() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ workshopId, studentId }: { workshopId: string; studentId: string }) =>
      workshopService.registerForWorkshop(workshopId, studentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workshops', variables.studentId] })
    },
  })
}

export function useCancelWorkshopRegistration() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ workshopId, studentId }: { workshopId: string; studentId: string }) =>
      workshopService.cancelRegistration(workshopId, studentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workshops', variables.studentId] })
    },
  })
}

// 9. Activities Hooks
export function useActivities(studentId: string) {
  return useQuery({
    queryKey: ['activities', studentId],
    queryFn: () => activityService.getStudentActivities(studentId),
    staleTime: 1000 * 60 * 5,
  })
}

export function useAddActivity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ studentId, activity }: { studentId: string; activity: any }) =>
      activityService.addActivity(studentId, activity),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['activities', variables.studentId] })
    },
  })
}

// 10. Messages Hooks
export function useConversations(userId: string) {
  return useQuery({
    queryKey: ['conversations', userId],
    queryFn: () => messageService.getConversations(userId),
    staleTime: 1000 * 60 * 2,
  })
}

export function useMessages(conversationId: string) {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => messageService.getMessages(conversationId),
    staleTime: 1000 * 30,
  })
}

// 11. Placements Hooks
export function usePlacements(studentCgpa?: number, studentId?: string) {
  return useQuery({
    queryKey: ['placements', studentCgpa, studentId],
    queryFn: () => placementService.getPlacements(studentCgpa, studentId),
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreatePlacement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof placementService.createPlacement>[0]) =>
      placementService.createPlacement(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placements'] })
    },
  })
}

export function useApplyPlacement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      placementId,
      studentId,
      resumeUrl,
    }: {
      placementId: string
      studentId: string
      resumeUrl?: string
    }) => placementService.applyForPlacement(placementId, studentId, resumeUrl),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placements'] })
    },
  })
}

export function useWithdrawPlacement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ placementId, studentId }: { placementId: string; studentId: string }) =>
      placementService.withdrawApplication(placementId, studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placements'] })
    },
  })
}

// 12. Notification Hooks
export function useNotifications(userId?: string) {
  return useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => notificationService.getNotifications(userId),
    staleTime: 1000 * 60 * 2,
  })
}

// 13. Admin Metrics Hook
export function useAdminMetrics() {
  return useQuery({
    queryKey: ['adminMetrics'],
    queryFn: () => adminService.getMetrics(),
    staleTime: 1000 * 60 * 5,
  })
}
