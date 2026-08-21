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

// 3. Assignment Hooks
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

// 4. Result Hooks
export function useResults(studentId: string) {
  return useQuery({
    queryKey: ['results', studentId],
    queryFn: () => resultService.getStudentResults(studentId),
    staleTime: 1000 * 60 * 10,
  })
}

// 5. Announcement Hooks
export function useAnnouncements(userId?: string) {
  return useQuery({
    queryKey: ['announcements', userId],
    queryFn: () => announcementService.getAnnouncements(userId),
    staleTime: 1000 * 60 * 5,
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

// 6. Event Hooks
export function useEvents(studentId?: string) {
  return useQuery({
    queryKey: ['events', studentId],
    queryFn: () => eventService.getEvents(studentId),
    staleTime: 1000 * 60 * 5,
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

// 7. Workshop Hooks
export function useWorkshops(studentId?: string) {
  return useQuery({
    queryKey: ['workshops', studentId],
    queryFn: () => workshopService.getWorkshops(studentId),
    staleTime: 1000 * 60 * 5,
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

// 8. Activities Hooks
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

// 9. Messages Hooks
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

// 10. Placements Hooks
export function usePlacements(studentCgpa?: number, studentId?: string) {
  return useQuery({
    queryKey: ['placements', studentCgpa, studentId],
    queryFn: () => placementService.getPlacements(studentCgpa, studentId),
    staleTime: 1000 * 60 * 5,
  })
}

export function useApplyPlacement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ placementId, studentId }: { placementId: string; studentId: string }) =>
      placementService.applyForPlacement(placementId, studentId),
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

// 11. Notification Hooks
export function useNotifications(userId?: string) {
  return useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => notificationService.getNotifications(userId),
    staleTime: 1000 * 60 * 2,
  })
}

// 12. Admin Metrics Hook
export function useAdminMetrics() {
  return useQuery({
    queryKey: ['adminMetrics'],
    queryFn: () => adminService.getMetrics(),
    staleTime: 1000 * 60 * 5,
  })
}
