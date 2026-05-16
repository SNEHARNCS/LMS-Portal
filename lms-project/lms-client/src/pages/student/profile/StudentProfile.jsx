import { useState, useEffect } from 'react'
import { useAuth } from '../../../context/AuthContext'
import api from '../../../services/api'
import toast from 'react-hot-toast'
import {
  User, Mail, Phone, BookOpen, Calendar,
  Hash, Save, Loader2, TrendingUp, FileText,
  Code2, Building2, CheckCircle, Edit3, X,
  Eye, EyeOff, Shield
} from 'lucide-react'
import { format } from 'date-fns'

const StatCard = ({ label, value, color = 'bg-green-100 text-green-700' }) => (
  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
    <p className="text-xs text-gray-400 mb-1">{label}</p>
    <p className={`text-xl font-bold ${color.split(' ')[1] || 'text-gray-800'}`}>{value}</p>
  </div>
)

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0">
    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
      <Icon size={15} className="text-gray-500" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-800 truncate">{value || 'N/A'}</p>
    </div>
  </div>
)

const StudentProfile = () => {
  const { user, loginUser } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [passMode, setPassMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', bio: '' })
  const [passForm, setPassForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: ''
  })
  const [showPass, setShowPass] = useState({
    current: false, new: false, confirm: false
  })

  const loadProfile = async () => {
    setLoading(true)
    try {
      const res = await api.get('/settings/student-profile')
      setData(res.data.data)
      setForm({
        name: res.data.data.user.name || '',
        phone: res.data.data.user.phone || '',
        bio: res.data.data.user.bio || ''
      })
    } catch (err) {
      console.error('Profile load error:', err)
      toast.error(err.response?.data?.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadProfile() }, [])

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return toast.error('Name is required')
    setSaving(true)
    try {
      const res = await api.put('/settings/profile', form)
      setData(prev => ({ ...prev, user: res.data.data }))
      loginUser(localStorage.getItem('lms_token'), res.data.data)
      setEditMode(false)
      toast.success('Profile updated successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally { setSaving(false) }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passForm.newPassword !== passForm.confirmPassword)
      return toast.error('Passwords do not match')
    if (passForm.newPassword.length < 6)
      return toast.error('Password must be at least 6 characters')
    setSaving(true)
    try {
      await api.put('/settings/change-password', {
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword
      })
      toast.success('Password changed successfully!')
      setPassMode(false)
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setSaving(false) }
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <Loader2 className="animate-spin text-green-600" size={32} />
      <p className="text-sm text-gray-400">Loading your profile...</p>
    </div>
  )

  if (!data) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center">
        <X size={28} className="text-red-500" />
      </div>
      <p className="text-gray-700 font-medium">Could not load profile</p>
      <p className="text-sm text-gray-400">Please check your connection and try again</p>
      <button onClick={loadProfile} className="btn-primary text-sm flex items-center gap-2">
        <Loader2 size={14} /> Retry
      </button>
    </div>
  )

  const { user: profile, enrolledCourses = [], stats = {} } = data

  return (
    <div className="space-y-5 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
        <p className="text-sm text-gray-400 mt-0.5">Your Profile Details</p>
      </div>

      {/* Avatar Banner */}
      <div className="card flex items-center gap-5 bg-gradient-to-r from-slate-800 to-slate-700 border-0">
        <div className="w-20 h-20 bg-green-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
          <span className="text-white text-3xl font-black">
            {profile?.name?.charAt(0)?.toUpperCase() || '?'}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-white">
            Welcome, {profile?.name || 'Student'}!
          </h2>
          <p className="text-slate-400 text-sm">{profile?.email}</p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="text-xs bg-green-500/20 text-green-400 px-3 py-1 rounded-full font-medium border border-green-500/30">
              Student
            </span>
            {profile?.studentId && (
              <span className="text-xs bg-slate-600 text-slate-300 px-3 py-1 rounded-full font-mono">
                {profile.studentId}
              </span>
            )}
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${
              profile?.status === 'ACTIVE'
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-red-500/20 text-red-400'
            }`}>
              {profile?.status}
            </span>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={() => { setEditMode(!editMode); setPassMode(false) }}
            className={`flex items-center gap-2 text-sm px-4 py-2 rounded-lg font-medium transition-all ${
              editMode
                ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                : 'bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30'
            }`}
          >
            {editMode ? <><X size={15} /> Cancel</> : <><Edit3 size={15} /> Edit Profile</>}
          </button>
          <button
            onClick={() => { setPassMode(!passMode); setEditMode(false) }}
            className={`flex items-center gap-2 text-sm px-4 py-2 rounded-lg font-medium transition-all ${
              passMode
                ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                : 'bg-slate-600 text-slate-300 hover:bg-slate-500'
            }`}
          >
            <Shield size={15} />
            {passMode ? 'Cancel' : 'Password'}
          </button>
        </div>
      </div>

      {/* Edit Profile Form */}
      {editMode && (
        <div className="card border-2 border-green-200 bg-green-50/30">
          <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Edit3 size={16} className="text-green-600" /> Edit Personal Information
          </h3>
          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Full Name *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="input-field"
                  placeholder="Your full name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Phone Number</label>
                <input
                  value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  className="input-field"
                  placeholder="+91 XXXXXXXXXX"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Bio</label>
              <textarea
                value={form.bio}
                onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                className="input-field"
                rows={2}
                placeholder="Write something about yourself..."
              />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setEditMode(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                {saving ? <><Loader2 size={15} className="animate-spin" />Saving...</> : <><Save size={15} />Save Changes</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Change Password Form */}
      {passMode && (
        <div className="card border-2 border-blue-200 bg-blue-50/30">
          <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Shield size={16} className="text-blue-600" /> Change Password
          </h3>
          <form onSubmit={handleChangePassword} className="space-y-3">
            {[
              { key: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
              { key: 'newPassword', label: 'New Password', placeholder: 'Min. 6 characters' },
              { key: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Repeat new password' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
                <div className="relative">
                  <input
                    type={showPass[key] ? 'text' : 'password'}
                    value={passForm[key]}
                    onChange={e => setPassForm(p => ({ ...p, [key]: e.target.value }))}
                    className="input-field pr-10"
                    placeholder={placeholder}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(p => ({ ...p, [key]: !p[key] }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPass[key] ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            ))}
            <div className="flex gap-3">
              <button type="button" onClick={() => setPassMode(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                {saving ? <><Loader2 size={15} className="animate-spin" />Changing...</> : <><Shield size={15} />Change Password</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <User size={16} className="text-green-600" />
            <h2 className="text-base font-semibold text-gray-800">Profile</h2>
            <span className="ml-auto text-xs text-gray-400">Personal Information</span>
          </div>
          <InfoRow icon={User} label="Full Name" value={profile?.name} />
          <InfoRow icon={Mail} label="Email Address" value={profile?.email} />
          <InfoRow icon={Phone} label="Phone Number" value={profile?.phone || 'Not provided'} />
          {profile?.bio && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Bio</p>
              <p className="text-sm text-gray-700">{profile.bio}</p>
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Hash size={16} className="text-green-600" />
            <h2 className="text-base font-semibold text-gray-800">Enrollment Details</h2>
          </div>
          <InfoRow icon={Hash} label="Student ID" value={profile?.studentId || 'Not assigned'} />
          <InfoRow
            icon={Calendar} label="Joined Date"
            value={profile?.createdAt ? format(new Date(profile.createdAt), 'dd MMM yyyy') : 'N/A'}
          />
          <InfoRow icon={User} label="Account Status" value={profile?.status} />
          <InfoRow icon={BookOpen} label="Course Mode" value={profile?.courseMode} />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen size={16} className="text-green-600" />
          <h2 className="text-base font-semibold text-gray-800">Course Information</h2>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <StatCard label="Current Course" value={stats.currentCourse || 'None'} />
          <StatCard label="Courses Enrolled" value={stats.coursesEnrolled ?? 0} />
          <StatCard
            label="Attendance Rate"
            value={`${stats.attendanceRate ?? 0}%`}
            color={`bg-${stats.attendanceRate >= 75 ? 'green' : 'orange'}-100 text-${stats.attendanceRate >= 75 ? 'green' : 'orange'}-700`}
          />
        </div>
        <div className="grid grid-cols-4 gap-3">
          {[
            { icon: TrendingUp, label: 'Total Classes', value: stats.totalClasses ?? 0 },
            { icon: FileText, label: 'Available Assessments', value: stats.availableAssessments ?? 0 },
            { icon: Code2, label: 'Programming Tasks', value: stats.programmingTasks ?? 0 },
            { icon: Building2, label: 'Company Questions', value: stats.companyQuestions ?? 0 },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-gray-50 rounded-xl p-3 border border-gray-100 text-center">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Icon size={15} className="text-green-600" />
              </div>
              <p className="text-xl font-bold text-gray-800">{value}</p>
              <p className="text-xs text-gray-400 mt-0.5 leading-tight">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Enrolled Courses List */}
      {enrolledCourses.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen size={16} className="text-green-600" />
            <h2 className="text-base font-semibold text-gray-800">Enrolled Courses</h2>
            <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
              {enrolledCourses.length} course{enrolledCourses.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {enrolledCourses.map(course => (
              <div key={course._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <BookOpen size={16} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{course.title}</p>
                  <p className="text-xs text-gray-400">{course.category}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-400">{course.duration}</span>
                    <span className="text-xs text-gray-300">·</span>
                    <span className="text-xs font-mono text-gray-400">#{course.courseId}</span>
                  </div>
                </div>
                <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentProfile
