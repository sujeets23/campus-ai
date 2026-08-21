import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { AppLayout } from '@/components/layouts/AppLayout'
import { ProtectedRoute } from '@/features/auth/ProtectedRoute'
import { LoginPage } from '@/features/auth/LoginPage'
import { useAuth } from '@/features/auth/AuthContext'

// Lazy-loaded pages
const StudentDashboard = lazy(() => import('@/features/dashboard/StudentDashboard').then(m => ({ default: m.StudentDashboard })))
const FacultyDashboard = lazy(() => import('@/features/dashboard/FacultyDashboard').then(m => ({ default: m.FacultyDashboard })))
const AdminDashboard = lazy(() => import('@/features/dashboard/AdminDashboard').then(m => ({ default: m.AdminDashboard })))
const PlacementOfficerDashboard = lazy(() => import('@/features/dashboard/PlacementOfficerDashboard').then(m => ({ default: m.PlacementOfficerDashboard })))
const AIAssistant = lazy(() => import('@/features/ai/AIAssistant').then(m => ({ default: m.AIAssistant })))
const AnnouncementsPage = lazy(() => import('@/features/announcements/AnnouncementsPage').then(m => ({ default: m.AnnouncementsPage })))
const TimetablePage = lazy(() => import('@/features/timetable/TimetablePage').then(m => ({ default: m.TimetablePage })))
const AttendancePage = lazy(() => import('@/features/attendance/AttendancePage').then(m => ({ default: m.AttendancePage })))
const AssignmentsPage = lazy(() => import('@/features/assignments/AssignmentsPage').then(m => ({ default: m.AssignmentsPage })))
const ResultsPage = lazy(() => import('@/features/results/ResultsPage').then(m => ({ default: m.ResultsPage })))
const EventsPage = lazy(() => import('@/features/events/EventsPage').then(m => ({ default: m.EventsPage })))
const WorkshopsPage = lazy(() => import('@/features/workshops/WorkshopsPage').then(m => ({ default: m.WorkshopsPage })))
const ActivitiesPage = lazy(() => import('@/features/activities/ActivitiesPage').then(m => ({ default: m.ActivitiesPage })))
const MessagesPage = lazy(() => import('@/features/messages/MessagesPage').then(m => ({ default: m.MessagesPage })))
const PlacementsPage = lazy(() => import('@/features/placements/PlacementsPage').then(m => ({ default: m.PlacementsPage })))
const NotificationsPage = lazy(() => import('@/features/notifications/NotificationsPage').then(m => ({ default: m.NotificationsPage })))
const ProfilePage = lazy(() => import('@/features/profile/ProfilePage').then(m => ({ default: m.ProfilePage })))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage').then(m => ({ default: m.SettingsPage })))

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-full py-24">
      <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

function RootRedirect() {
  const { role, isLoading } = useAuth()
  if (isLoading) return <PageLoader />
  if (role === 'student') return <Navigate to="/dashboard" replace />
  if (role === 'faculty') return <Navigate to="/faculty" replace />
  if (role === 'admin') return <Navigate to="/admin" replace />
  if (role === 'placement_officer') return <Navigate to="/placement-officer" replace />
  return <Navigate to="/login" replace />
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<RootRedirect />} />

            {/* Student routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/dashboard" element={<Suspense fallback={<PageLoader />}><StudentDashboard /></Suspense>} />
              <Route path="/results" element={<Suspense fallback={<PageLoader />}><ResultsPage /></Suspense>} />
              <Route path="/activities" element={<Suspense fallback={<PageLoader />}><ActivitiesPage /></Suspense>} />
            </Route>

            {/* Faculty routes */}
            <Route element={<ProtectedRoute allowedRoles={['faculty']} />}>
              <Route path="/faculty" element={<Suspense fallback={<PageLoader />}><FacultyDashboard /></Suspense>} />
            </Route>

            {/* Admin routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<Suspense fallback={<PageLoader />}><AdminDashboard /></Suspense>} />
            </Route>

            {/* Placement officer routes */}
            <Route element={<ProtectedRoute allowedRoles={['placement_officer']} />}>
              <Route path="/placement-officer" element={<Suspense fallback={<PageLoader />}><PlacementOfficerDashboard /></Suspense>} />
            </Route>

            {/* Shared routes */}
            <Route path="/ai" element={<Suspense fallback={<PageLoader />}><AIAssistant /></Suspense>} />
            <Route path="/announcements" element={<Suspense fallback={<PageLoader />}><AnnouncementsPage /></Suspense>} />
            <Route path="/timetable" element={<Suspense fallback={<PageLoader />}><TimetablePage /></Suspense>} />
            <Route path="/attendance" element={<Suspense fallback={<PageLoader />}><AttendancePage /></Suspense>} />
            <Route path="/assignments" element={<Suspense fallback={<PageLoader />}><AssignmentsPage /></Suspense>} />
            <Route path="/events" element={<Suspense fallback={<PageLoader />}><EventsPage /></Suspense>} />
            <Route path="/workshops" element={<Suspense fallback={<PageLoader />}><WorkshopsPage /></Suspense>} />
            <Route path="/messages" element={<Suspense fallback={<PageLoader />}><MessagesPage /></Suspense>} />
            <Route path="/placements" element={<Suspense fallback={<PageLoader />}><PlacementsPage /></Suspense>} />
            <Route path="/notifications" element={<Suspense fallback={<PageLoader />}><NotificationsPage /></Suspense>} />
            <Route path="/profile" element={<Suspense fallback={<PageLoader />}><ProfilePage /></Suspense>} />
            <Route path="/settings" element={<Suspense fallback={<PageLoader />}><SettingsPage /></Suspense>} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
