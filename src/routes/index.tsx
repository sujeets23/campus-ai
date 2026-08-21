import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { ProtectedRoute } from '@/features/auth/ProtectedRoute'
import { LoginPage } from '@/features/auth/LoginPage'
import { useAuth } from '@/features/auth/AuthContext'

// Layouts
import { StudentLayout } from '@/components/layouts/StudentLayout'
import { FacultyLayout } from '@/components/layouts/FacultyLayout'
import { AdminLayout } from '@/components/layouts/AdminLayout'
import { PlacementLayout } from '@/components/layouts/PlacementLayout'

// Student Pages
const StudentDashboard = lazy(() => import('@/features/student/StudentDashboard').then(m => ({ default: m.StudentDashboard })))
const StudentAnnouncements = lazy(() => import('@/features/student/StudentAnnouncements').then(m => ({ default: m.StudentAnnouncements })))
const StudentAcademics = lazy(() => import('@/features/student/StudentAcademics').then(m => ({ default: m.StudentAcademics })))
const StudentAssignments = lazy(() => import('@/features/student/StudentAssignments').then(m => ({ default: m.StudentAssignments })))
const StudentAttendance = lazy(() => import('@/features/student/StudentAttendance').then(m => ({ default: m.StudentAttendance })))
const StudentEvents = lazy(() => import('@/features/student/StudentEvents').then(m => ({ default: m.StudentEvents })))
const StudentPlacements = lazy(() => import('@/features/student/StudentPlacements').then(m => ({ default: m.StudentPlacements })))
const StudentApplications = lazy(() => import('@/features/student/StudentApplications').then(m => ({ default: m.StudentApplications })))
const StudentProfile = lazy(() => import('@/features/student/StudentProfile').then(m => ({ default: m.StudentProfile })))
const StudentNotifications = lazy(() => import('@/features/student/StudentNotifications').then(m => ({ default: m.StudentNotifications })))

// Faculty Pages
const FacultyDashboard = lazy(() => import('@/features/faculty/FacultyDashboard').then(m => ({ default: m.FacultyDashboard })))
const FacultyCourses = lazy(() => import('@/features/faculty/FacultyCourses').then(m => ({ default: m.FacultyCourses })))
const FacultyStudents = lazy(() => import('@/features/faculty/FacultyStudents').then(m => ({ default: m.FacultyStudents })))
const FacultyAnnouncements = lazy(() => import('@/features/faculty/FacultyAnnouncements').then(m => ({ default: m.FacultyAnnouncements })))
const FacultyAssignments = lazy(() => import('@/features/faculty/FacultyAssignments').then(m => ({ default: m.FacultyAssignments })))
const FacultyAttendance = lazy(() => import('@/features/faculty/FacultyAttendance').then(m => ({ default: m.FacultyAttendance })))
const FacultyResources = lazy(() => import('@/features/faculty/FacultyResources').then(m => ({ default: m.FacultyResources })))
const FacultyEvents = lazy(() => import('@/features/faculty/FacultyEvents').then(m => ({ default: m.FacultyEvents })))
const FacultyTools = lazy(() => import('@/features/faculty/FacultyTools').then(m => ({ default: m.FacultyTools })))
const FacultyProfile = lazy(() => import('@/features/faculty/FacultyProfile').then(m => ({ default: m.FacultyProfile })))

// Admin Pages
const AdminDashboard = lazy(() => import('@/features/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })))
const UserManagement = lazy(() => import('@/features/admin/UserManagement').then(m => ({ default: m.UserManagement })))
const StudentManagement = lazy(() => import('@/features/admin/StudentManagement').then(m => ({ default: m.StudentManagement })))
const FacultyManagement = lazy(() => import('@/features/admin/FacultyManagement').then(m => ({ default: m.FacultyManagement })))
const DepartmentManagement = lazy(() => import('@/features/admin/DepartmentManagement').then(m => ({ default: m.DepartmentManagement })))
const CourseManagement = lazy(() => import('@/features/admin/CourseManagement').then(m => ({ default: m.CourseManagement })))
const AdminAcademics = lazy(() => import('@/features/admin/AdminAcademics').then(m => ({ default: m.AdminAcademics })))
const AdminAnnouncements = lazy(() => import('@/features/admin/AdminAnnouncements').then(m => ({ default: m.AdminAnnouncements })))
const AdminEvents = lazy(() => import('@/features/admin/AdminEvents').then(m => ({ default: m.AdminEvents })))
const AdminPlacements = lazy(() => import('@/features/admin/AdminPlacements').then(m => ({ default: m.AdminPlacements })))
const AdminReports = lazy(() => import('@/features/admin/AdminReports').then(m => ({ default: m.AdminReports })))
const SystemSettings = lazy(() => import('@/features/admin/SystemSettings').then(m => ({ default: m.SystemSettings })))

// Placement Officer Pages
const PlacementDashboard = lazy(() => import('@/features/placement/PlacementDashboard').then(m => ({ default: m.PlacementDashboard })))
const Companies = lazy(() => import('@/features/placement/Companies').then(m => ({ default: m.Companies })))
const Jobs = lazy(() => import('@/features/placement/Jobs').then(m => ({ default: m.Jobs })))
const Applications = lazy(() => import('@/features/placement/Applications').then(m => ({ default: m.Applications })))
const PlacementDrives = lazy(() => import('@/features/placement/PlacementDrives').then(m => ({ default: m.PlacementDrives })))
const StudentsDirectory = lazy(() => import('@/features/placement/StudentsDirectory').then(m => ({ default: m.StudentsDirectory })))
const ShortlistedCandidates = lazy(() => import('@/features/placement/ShortlistedCandidates').then(m => ({ default: m.ShortlistedCandidates })))
const SelectedCandidates = lazy(() => import('@/features/placement/SelectedCandidates').then(m => ({ default: m.SelectedCandidates })))
const PlacementReports = lazy(() => import('@/features/placement/PlacementReports').then(m => ({ default: m.PlacementReports })))

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-full py-24">
      <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

function RootRedirect() {
  const { role, isLoading, isAuthenticated } = useAuth()
  if (isLoading) return <PageLoader />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role === 'student') return <Navigate to="/student/dashboard" replace />
  if (role === 'faculty') return <Navigate to="/faculty/dashboard" replace />
  if (role === 'admin') return <Navigate to="/admin/dashboard" replace />
  if (role === 'placement_officer') return <Navigate to="/placement/dashboard" replace />
  return <Navigate to="/login" replace />
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Login Route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Root Redirect */}
        <Route path="/" element={<RootRedirect />} />

        {/* STUDENT PORTAL ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<Navigate to="/student/dashboard" replace />} />
            <Route path="dashboard" element={<Suspense fallback={<PageLoader />}><StudentDashboard /></Suspense>} />
            <Route path="announcements" element={<Suspense fallback={<PageLoader />}><StudentAnnouncements /></Suspense>} />
            <Route path="academics" element={<Suspense fallback={<PageLoader />}><StudentAcademics /></Suspense>} />
            <Route path="assignments" element={<Suspense fallback={<PageLoader />}><StudentAssignments /></Suspense>} />
            <Route path="attendance" element={<Suspense fallback={<PageLoader />}><StudentAttendance /></Suspense>} />
            <Route path="events" element={<Suspense fallback={<PageLoader />}><StudentEvents /></Suspense>} />
            <Route path="placements" element={<Suspense fallback={<PageLoader />}><StudentPlacements /></Suspense>} />
            <Route path="applications" element={<Suspense fallback={<PageLoader />}><StudentApplications /></Suspense>} />
            <Route path="profile" element={<Suspense fallback={<PageLoader />}><StudentProfile /></Suspense>} />
            <Route path="notifications" element={<Suspense fallback={<PageLoader />}><StudentNotifications /></Suspense>} />
          </Route>
        </Route>

        {/* FACULTY PORTAL ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={['faculty']} />}>
          <Route path="/faculty" element={<FacultyLayout />}>
            <Route index element={<Navigate to="/faculty/dashboard" replace />} />
            <Route path="dashboard" element={<Suspense fallback={<PageLoader />}><FacultyDashboard /></Suspense>} />
            <Route path="courses" element={<Suspense fallback={<PageLoader />}><FacultyCourses /></Suspense>} />
            <Route path="students" element={<Suspense fallback={<PageLoader />}><FacultyStudents /></Suspense>} />
            <Route path="announcements" element={<Suspense fallback={<PageLoader />}><FacultyAnnouncements /></Suspense>} />
            <Route path="assignments" element={<Suspense fallback={<PageLoader />}><FacultyAssignments /></Suspense>} />
            <Route path="attendance" element={<Suspense fallback={<PageLoader />}><FacultyAttendance /></Suspense>} />
            <Route path="resources" element={<Suspense fallback={<PageLoader />}><FacultyResources /></Suspense>} />
            <Route path="events" element={<Suspense fallback={<PageLoader />}><FacultyEvents /></Suspense>} />
            <Route path="tools" element={<Suspense fallback={<PageLoader />}><FacultyTools /></Suspense>} />
            <Route path="profile" element={<Suspense fallback={<PageLoader />}><FacultyProfile /></Suspense>} />
          </Route>
        </Route>

        {/* ADMIN PORTAL ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<Suspense fallback={<PageLoader />}><AdminDashboard /></Suspense>} />
            <Route path="users" element={<Suspense fallback={<PageLoader />}><UserManagement /></Suspense>} />
            <Route path="students" element={<Suspense fallback={<PageLoader />}><StudentManagement /></Suspense>} />
            <Route path="faculty" element={<Suspense fallback={<PageLoader />}><FacultyManagement /></Suspense>} />
            <Route path="departments" element={<Suspense fallback={<PageLoader />}><DepartmentManagement /></Suspense>} />
            <Route path="courses" element={<Suspense fallback={<PageLoader />}><CourseManagement /></Suspense>} />
            <Route path="academics" element={<Suspense fallback={<PageLoader />}><AdminAcademics /></Suspense>} />
            <Route path="announcements" element={<Suspense fallback={<PageLoader />}><AdminAnnouncements /></Suspense>} />
            <Route path="events" element={<Suspense fallback={<PageLoader />}><AdminEvents /></Suspense>} />
            <Route path="placements" element={<Suspense fallback={<PageLoader />}><AdminPlacements /></Suspense>} />
            <Route path="reports" element={<Suspense fallback={<PageLoader />}><AdminReports /></Suspense>} />
            <Route path="settings" element={<Suspense fallback={<PageLoader />}><SystemSettings /></Suspense>} />
          </Route>
        </Route>

        {/* PLACEMENT OFFICER PORTAL ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={['placement_officer']} />}>
          <Route path="/placement" element={<PlacementLayout />}>
            <Route index element={<Navigate to="/placement/dashboard" replace />} />
            <Route path="dashboard" element={<Suspense fallback={<PageLoader />}><PlacementDashboard /></Suspense>} />
            <Route path="companies" element={<Suspense fallback={<PageLoader />}><Companies /></Suspense>} />
            <Route path="jobs" element={<Suspense fallback={<PageLoader />}><Jobs /></Suspense>} />
            <Route path="applications" element={<Suspense fallback={<PageLoader />}><Applications /></Suspense>} />
            <Route path="drives" element={<Suspense fallback={<PageLoader />}><PlacementDrives /></Suspense>} />
            <Route path="students" element={<Suspense fallback={<PageLoader />}><StudentsDirectory /></Suspense>} />
            <Route path="shortlisted" element={<Suspense fallback={<PageLoader />}><ShortlistedCandidates /></Suspense>} />
            <Route path="selected" element={<Suspense fallback={<PageLoader />}><SelectedCandidates /></Suspense>} />
            <Route path="reports" element={<Suspense fallback={<PageLoader />}><PlacementReports /></Suspense>} />
          </Route>
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  )
}
