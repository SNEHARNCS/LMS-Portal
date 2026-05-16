import Sidebar from './Sidebar'
import Navbar from './Navbar'
import { useLocation } from 'react-router-dom'

const pageTitles = {
  '/admin/dashboard': 'Admin Dashboard',
  '/admin/students': 'Students',
  '/admin/courses': 'Courses',
  '/admin/schedule': 'Schedule Management',
  '/admin/assessments': 'Assessments',
  '/admin/programming': 'Programming Tasks',
  '/admin/company-questions': 'Company Questions',
  '/admin/attendance': 'Attendance Management',
  '/admin/notifications': 'Notifications',
  '/admin/settings': 'Settings',
  '/admin/reports': 'Reports & Analytics',
  '/student/dashboard': 'Dashboard',
  '/student/courses': 'My Courses',
  '/student/assessments': 'Assessments',
  '/student/programming': 'Programming Tasks',
  '/student/company-questions': 'Company Questions',
  '/student/attendance': 'My Attendance',
  '/student/schedule': 'Schedule',
  '/student/profile': 'My Profile',
}

const Layout = ({ children }) => {
  const { pathname } = useLocation()
  const title = pageTitles[pathname] || 'LMS Portal'

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-56 flex flex-col min-h-screen">
        <Navbar title={title} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}

export default Layout
