import { useEffect, useState } from 'react'
import { getDashboardStats } from '../../services/dashboardService'
import { Users, BookOpen, TrendingUp, ClipboardCheck,
  UserPlus, PlusCircle, FileText, ClipboardList, Download, Loader2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Modal from '../../components/ui/Modal'
import { register } from '../../services/authService'

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="stat-card">
    <div className="flex items-center justify-between">
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <div className={`p-2 rounded-lg ${color}`}><Icon size={18} className="text-white" /></div>
    </div>
    <p className="text-3xl font-bold text-gray-800">{value}</p>
    <p className="text-xs text-gray-400">{sub}</p>
  </div>
)

const QuickAction = ({ icon: Icon, label, onClick }) => (
  <button onClick={onClick}
    className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-green-200 hover:bg-green-50 transition-all group">
    <div className="w-10 h-10 bg-green-100 group-hover:bg-green-600 rounded-xl flex items-center justify-center transition-colors">
      <Icon size={20} className="text-green-600 group-hover:text-white transition-colors" />
    </div>
    <span className="text-xs font-medium text-gray-600 group-hover:text-green-700 text-center">{label}</span>
  </button>
)

// Quick Create User Modal
const QuickCreateModal = ({ open, onClose, role }) => {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await register({ ...form, role })
      toast.success(`${role} created successfully!`)
      onClose()
      setForm({ name: '', email: '', password: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create')
    } finally { setLoading(false) }
  }

  const titles = { STUDENT: 'Create Student', TEACHER: 'Create Teacher', ADMIN: 'Create Admin' }

  return (
    <Modal open={open} onClose={onClose} title={titles[role] || 'Create User'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Full Name *</label>
          <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            className="input-field" placeholder="Enter full name" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Email *</label>
          <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
            className="input-field" placeholder="email@example.com" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Password *</label>
          <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
            className="input-field" placeholder="Min. 6 characters" required />
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
            {loading ? <><Loader2 size={16} className="animate-spin" />Creating...</> : `Create ${role}`}
          </button>
        </div>
      </form>
    </Modal>
  )
}

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [createRole, setCreateRole] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false))
  }, [])

  const statCards = [
    { icon: Users, label: 'Total Students', value: stats?.totalStudents ?? 0, sub: 'Enrolled in all courses', color: 'bg-blue-500' },
    { icon: BookOpen, label: 'Active Courses', value: stats?.activeCourses ?? 0, sub: 'Currently running', color: 'bg-purple-500' },
    { icon: TrendingUp, label: 'Completion Rate', value: `${stats?.completionRate ?? 0}%`, sub: 'Across all assessments', color: 'bg-orange-500' },
    { icon: ClipboardCheck, label: 'Attendance Rate', value: `${stats?.attendanceRate ?? 0}%`, sub: 'Average class attendance', color: 'bg-green-500' },
  ]

  const quickActions = [
    { icon: UserPlus, label: 'Add Student', onClick: () => navigate('/admin/students') },
    { icon: PlusCircle, label: 'Create Course', onClick: () => navigate('/admin/courses') },
    { icon: FileText, label: 'Add Assessment', onClick: () => navigate('/admin/assessments') },
    { icon: ClipboardList, label: 'Mark Attendance', onClick: () => navigate('/admin/attendance') },
    { icon: Download, label: 'Export Reports', onClick: () => navigate('/admin/reports') },
  ]

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'create-student', label: 'Create Student' },
    { key: 'create-teacher', label: 'Create Teacher' },
    { key: 'create-admin', label: 'Create Admin' },
  ]

  const handleTabClick = (key) => {
    setActiveTab(key)
    if (key === 'create-student') setCreateRole('STUDENT')
    else if (key === 'create-teacher') setCreateRole('TEACHER')
    else if (key === 'create-admin') setCreateRole('ADMIN')
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="animate-spin text-green-600" size={32} />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => handleTabClick(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-green-600 text-green-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >{tab.label}</button>
        ))}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => <StatCard key={card.label} {...card} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-gray-800">Quick Actions</h2>
            <p className="text-xs text-gray-400 mt-0.5">Frequently used admin functions</p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {quickActions.map(action => <QuickAction key={action.label} {...action} />)}
          </div>
        </div>
        <div className="card">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-gray-800">Upcoming Events</h2>
            <p className="text-xs text-gray-400 mt-0.5">Classes, assessments, and deadlines</p>
          </div>
          <MiniCalendar />
        </div>
      </div>

      {/* Quick Create Modal */}
      <QuickCreateModal
        open={!!createRole}
        onClose={() => { setCreateRole(null); setActiveTab('overview') }}
        role={createRole}
      />
    </div>
  )
}

const MiniCalendar = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  const monthName = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  return (
    <div>
      <div className="text-center mb-3">
        <p className="text-sm font-medium text-gray-700">{monthName}</p>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
        {days.map(d => <p key={d} className="text-xs text-gray-400 font-medium py-1">{d}</p>)}
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {cells.map((d, i) => (
          <div key={i} className={`text-xs py-1.5 rounded-md ${
            d === today.getDate() ? 'bg-green-600 text-white font-bold' :
            d ? 'text-gray-600 hover:bg-gray-100 cursor-pointer' : ''
          }`}>{d || ''}</div>
        ))}
      </div>
    </div>
  )
}

export default AdminDashboard
