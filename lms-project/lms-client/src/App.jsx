import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import Layout from './components/Layout'

// Auth
import Login from './pages/auth/Login'

// Admin
import AdminDashboard from './pages/admin/Dashboard'
import Students from './pages/admin/students/Students'
import Courses from './pages/admin/courses/Courses'
import Assessments from './pages/admin/assessments/Assessments'
import Schedule from './pages/admin/schedule/Schedule'
import Programming from './pages/admin/programming/Programming'
import Attendance from './pages/admin/attendance/Attendance'
import CompanyQuestions from './pages/admin/company-questions/CompanyQuestions'
import Notifications from './pages/admin/notifications/Notifications'
import Settings from './pages/admin/settings/Settings'
import Reports from './pages/admin/reports/Reports'

// Student
import StudentDashboard from './pages/student/Dashboard'
import StudentCourses from './pages/student/courses/StudentCourses'
import StudentAssessments from './pages/student/assessments/StudentAssessments'
import AttemptQuiz from './pages/student/assessments/AttemptQuiz'
import StudentProgramming from './pages/student/programming/StudentProgramming'
import StudentAttendance from './pages/student/attendance/StudentAttendance'
import StudentCompanyQuestions from './pages/student/company-questions/StudentCompanyQuestions'
import StudentProfile from './pages/student/profile/StudentProfile'
import StudentSchedule from './pages/student/Schedule'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Admin Routes */}
          <Route path="/admin/*" element={
            <ProtectedRoute roles={['ADMIN', 'TEACHER']}>
              <Layout>
                <Routes>
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="students" element={<Students />} />
                  <Route path="courses" element={<Courses />} />
                  <Route path="assessments" element={<Assessments />} />
                  <Route path="schedule" element={<Schedule />} />
                  <Route path="programming" element={<Programming />} />
                  <Route path="attendance" element={<Attendance />} />
                  <Route path="company-questions" element={<CompanyQuestions />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="reports" element={<Reports />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          } />

          {/* Student Routes */}
          <Route path="/student/*" element={
            <ProtectedRoute roles={['STUDENT']}>
              <Layout>
                <Routes>
                  <Route path="dashboard" element={<StudentDashboard />} />
                  <Route path="courses" element={<StudentCourses />} />
                  <Route path="assessments" element={<StudentAssessments />} />
                  <Route path="assessments/:id/attempt" element={<AttemptQuiz />} />
                  <Route path="programming" element={<StudentProgramming />} />
                  <Route path="company-questions" element={<StudentCompanyQuestions />} />
                  <Route path="schedule" element={<StudentSchedule />} />
                  <Route path="attendance" element={<StudentAttendance />} />
                  <Route path="profile" element={<StudentProfile />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
