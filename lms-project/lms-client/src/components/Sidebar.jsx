import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  GraduationCap, LayoutDashboard, Users, BookOpen,
  Calendar, FileText, Code2, Building2, ClipboardCheck,
  Bell, Settings, LogOut, BarChart2
} from 'lucide-react'

const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/students', icon: Users, label: 'Students' },
  { to: '/admin/courses', icon: BookOpen, label: 'Courses' },
  { to: '/admin/schedule', icon: Calendar, label: 'Schedule' },
  { to: '/admin/assessments', icon: FileText, label: 'Assessments' },
  { to: '/admin/programming', icon: Code2, label: 'Programming' },
  { to: '/admin/company-questions', icon: Building2, label: 'Company Questions' },
  { to: '/admin/attendance', icon: ClipboardCheck, label: 'Attendance' },
  { to: '/admin/notifications', icon: Bell, label: 'Notifications' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
  { to: '/admin/reports', icon: BarChart2, label: 'Reports' },
]

const studentLinks = [
  { to: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/courses', icon: BookOpen, label: 'Courses' },
  { to: '/student/assessments', icon: FileText, label: 'Assessments' },
  { to: '/student/programming', icon: Code2, label: 'Programming' },
  { to: '/student/schedule', icon: Calendar, label: 'Schedule' },
  { to: '/student/company-questions', icon: Building2, label: 'Company Questions' },
  { to: '/student/attendance', icon: ClipboardCheck, label: 'Attendance' },
  { to: '/student/profile', icon: Users, label: 'Profile' },
]

const Sidebar = () => {
  const { user, logoutUser } = useAuth()
  const navigate = useNavigate()
  const links = user?.role === 'STUDENT' ? studentLinks : adminLinks
  const portalName = user?.role === 'STUDENT' ? 'Cloud Institution' : 'Admin Portal'

  const handleLogout = () => {
    logoutUser()
    toast.success('Logged out')
    navigate('/login')
  }

  return (
    <aside className="w-56 min-h-screen bg-slate-900 flex flex-col fixed left-0 top-0 z-40">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-700/50">
        <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <GraduationCap size={18} className="text-white" />
        </div>
        <span className="text-white font-semibold text-sm leading-tight">{portalName}</span>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group
              ${isActive
                ? 'bg-green-600 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon size={17} className="flex-shrink-0" />
            <span className="flex-1">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-slate-700/50">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-medium truncate">{user?.name}</p>
            <p className="text-slate-400 text-xs truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
