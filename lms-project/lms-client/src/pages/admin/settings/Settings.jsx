import { useState, useEffect } from 'react'
import { useAuth } from '../../../context/AuthContext'
import {
  getProfile, updateProfile, changePassword,
  getTeachers, createTeacher, deleteTeacher
} from '../../../services/settingsService'
import { getCourses } from '../../../services/courseService'
import toast from 'react-hot-toast'
import {
  Settings as SettingsIcon, User, Bell, Users,
  Shield, CreditCard, Save, Loader2, Eye, EyeOff,
  UserPlus, Trash2, BookOpen
} from 'lucide-react'

const tabs = [
  { key: 'general', icon: SettingsIcon, label: 'General' },
  { key: 'profile', icon: User, label: 'Profile' },
  { key: 'notifications', icon: Bell, label: 'Notifications' },
  { key: 'teachers', icon: Users, label: 'Teachers' },
  { key: 'security', icon: Shield, label: 'Security' },
  { key: 'billing', icon: CreditCard, label: 'Billing' },
]

const Settings = () => {
  const { user, loginUser } = useAuth()
  const [tab, setTab] = useState('profile')
  const [profile, setProfile] = useState(null)
  const [teachers, setTeachers] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', bio: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [savingPass, setSavingPass] = useState(false)
  const [showPass, setShowPass] = useState({ currentPassword: false, newPassword: false, confirmPassword: false })
  const [teacherForm, setTeacherForm] = useState({ name: '', email: '', password: '' })
  const [savingTeacher, setSavingTeacher] = useState(false)
  const [notifPrefs, setNotifPrefs] = useState({
    emailOnNewStudent: true,
    emailOnAssessment: true,
    emailOnAttendance: false,
    pushNotifications: true,
  })

  useEffect(() => {
    Promise.all([getProfile(), getTeachers(), getCourses()])
      .then(([p, t, c]) => {
        setProfile(p)
        setProfileForm({ name: p.name, phone: p.phone || '', bio: p.bio || '' })
        setTeachers(t)
        setCourses(c)
      })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false))
  }, [])

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const updated = await updateProfile(profileForm)
      setProfile(updated)
      loginUser(localStorage.getItem('lms_token'), updated)
      toast.success('Profile updated!')
    } catch { toast.error('Failed to update profile') }
    finally { setSavingProfile(false) }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passForm.newPassword !== passForm.confirmPassword) return toast.error('Passwords do not match')
    if (passForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters')
    setSavingPass(true)
    try {
      await changePassword({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword })
      toast.success('Password changed successfully!')
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setSavingPass(false) }
  }

  const handleCreateTeacher = async (e) => {
    e.preventDefault()
    setSavingTeacher(true)
    try {
      const teacher = await createTeacher(teacherForm)
      setTeachers(prev => [...prev, { ...teacher, courses: [] }])
      setTeacherForm({ name: '', email: '', password: '' })
      toast.success('Teacher account created!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create teacher')
    } finally { setSavingTeacher(false) }
  }

  const handleDeleteTeacher = async (id, name) => {
    if (!window.confirm(`Delete teacher ${name}?`)) return
    try {
      await deleteTeacher(id)
      setTeachers(prev => prev.filter(t => t._id !== id))
      toast.success('Teacher deleted')
    } catch { toast.error('Failed to delete') }
  }

  if (loading) return (
    <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
  )

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage your account settings and preferences</p>
      </div>

      <div className="flex gap-1 border-b border-gray-200 overflow-x-auto">
        {tabs.map(({ key, icon: Icon, label }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              tab === key ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      <div className="max-w-2xl">
        {tab === 'general' && (
          <div className="card">
            <h2 className="text-base font-semibold text-gray-800 mb-4">General Settings</h2>
            <div className="space-y-4">
              {[
                { label: 'Institution Name', value: 'Cloud Institution' },
                { label: 'Portal URL', value: 'cloudinstitution.in' },
                { label: 'Timezone', value: 'Asia/Kolkata (IST)' },
                { label: 'Language', value: 'English' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-3 border-b border-gray-50">
                  <span className="text-sm font-medium text-gray-700">{label}</span>
                  <span className="text-sm text-gray-500">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div className="card">
            <h2 className="text-base font-semibold text-gray-800 mb-1">Profile Settings</h2>
            <p className="text-sm text-gray-400 mb-6">Update your personal information</p>
            <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
              <div className="w-16 h-16 bg-green-600 rounded-2xl flex items-center justify-center">
                <span className="text-white text-2xl font-bold">{profile?.name?.charAt(0)}</span>
              </div>
              <div>
                <p className="font-semibold text-gray-800">{profile?.name}</p>
                <p className="text-sm text-gray-500">{profile?.email}</p>
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">{profile?.role}</span>
              </div>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Full Name</label>
                <input value={profileForm.name} onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
                <input value={profile?.email} disabled className="input-field bg-gray-50 text-gray-400 cursor-not-allowed" />
                <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Phone</label>
                <input value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} className="input-field" placeholder="+91 XXXXXXXXXX" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Bio</label>
                <textarea value={profileForm.bio} onChange={e => setProfileForm(p => ({ ...p, bio: e.target.value }))} className="input-field" rows={3} placeholder="Write a short bio..." />
              </div>
              <button type="submit" disabled={savingProfile} className="btn-primary flex items-center gap-2">
                {savingProfile ? <><Loader2 size={16} className="animate-spin" />Saving...</> : <><Save size={16} />Save Changes</>}
              </button>
            </form>
          </div>
        )}

        {tab === 'notifications' && (
          <div className="card">
            <h2 className="text-base font-semibold text-gray-800 mb-1">Notification Preferences</h2>
            <p className="text-sm text-gray-400 mb-6">Choose what notifications you receive</p>
            <div className="space-y-4">
              {[
                { key: 'emailOnNewStudent', label: 'New student registered', sub: 'Get notified when a new student joins' },
                { key: 'emailOnAssessment', label: 'Assessment completed', sub: 'Get notified when a student submits a quiz' },
                { key: 'emailOnAttendance', label: 'Daily attendance reminder', sub: 'Get a reminder to mark attendance' },
                { key: 'pushNotifications', label: 'Push notifications', sub: 'Enable in-app push notifications' },
              ].map(({ key, label, sub }) => (
                <div key={key} className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
                  </div>
                  <button onClick={() => setNotifPrefs(p => ({ ...p, [key]: !p[key] }))}
                    className={`relative w-11 h-6 rounded-full transition-colors ${notifPrefs[key] ? 'bg-green-600' : 'bg-gray-200'}`}>
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${notifPrefs[key] ? 'translate-x-5' : ''}`} />
                  </button>
                </div>
              ))}
              <button onClick={() => toast.success('Preferences saved!')} className="btn-primary flex items-center gap-2">
                <Save size={16} /> Save Preferences
              </button>
            </div>
          </div>
        )}

        {tab === 'teachers' && (
          <div className="space-y-4">
            <div className="card">
              <h2 className="text-base font-semibold text-gray-800 mb-1">Create Teacher Account</h2>
              <p className="text-sm text-gray-400 mb-4">Add a new teacher to the platform</p>
              <form onSubmit={handleCreateTeacher} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Name *</label>
                    <input value={teacherForm.name} onChange={e => setTeacherForm(p => ({ ...p, name: e.target.value }))} className="input-field" placeholder="Teacher's full name" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Email *</label>
                    <input type="email" value={teacherForm.email} onChange={e => setTeacherForm(p => ({ ...p, email: e.target.value }))} className="input-field" placeholder="teacher@example.com" required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Password *</label>
                  <input type="password" value={teacherForm.password} onChange={e => setTeacherForm(p => ({ ...p, password: e.target.value }))} className="input-field" placeholder="Set a temporary password" required />
                </div>
                <button type="submit" disabled={savingTeacher} className="btn-primary flex items-center gap-2">
                  {savingTeacher ? <><Loader2 size={16} className="animate-spin" />Creating...</> : <><UserPlus size={16} />Create Teacher Account</>}
                </button>
              </form>
            </div>
            <div className="card">
              <h2 className="text-base font-semibold text-gray-800 mb-1">Manage Teachers</h2>
              <p className="text-sm text-gray-400 mb-4">View and manage teacher accounts</p>
              {teachers.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No teachers yet</p>
              ) : (
                <div className="space-y-3">
                  {teachers.map(teacher => (
                    <div key={teacher._id} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                            <span className="text-white font-bold text-sm">{teacher.name?.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{teacher.name}</p>
                            <p className="text-xs text-gray-400">{teacher.email}</p>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteTeacher(teacher._id, teacher.name)} className="p-2 hover:bg-red-50 rounded-lg text-red-400 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <BookOpen size={14} className="text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {teacher.courses?.length > 0 ? teacher.courses.map(c => c.title).join(', ') : 'No courses assigned'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'security' && (
          <div className="card">
            <h2 className="text-base font-semibold text-gray-800 mb-1">Security Settings</h2>
            <p className="text-sm text-gray-400 mb-6">Change your password</p>
            <form onSubmit={handleChangePassword} className="space-y-4">
              {[
                { key: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
                { key: 'newPassword', label: 'New Password', placeholder: 'Enter new password' },
                { key: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Confirm new password' },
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
                    <button type="button" onClick={() => setShowPass(p => ({ ...p, [key]: !p[key] }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPass[key] ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              ))}
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-3">
                <p className="text-xs text-amber-700">Password must be at least 6 characters with uppercase, number and special character</p>
              </div>
              <button type="submit" disabled={savingPass} className="btn-primary flex items-center gap-2">
                {savingPass ? <><Loader2 size={16} className="animate-spin" />Changing...</> : <><Shield size={16} />Change Password</>}
              </button>
            </form>
          </div>
        )}

        {tab === 'billing' && (
          <div className="card">
            <h2 className="text-base font-semibold text-gray-800 mb-4">Billing & Subscription</h2>
            <div className="bg-green-50 border border-green-100 rounded-xl p-5 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-green-800">Current Plan</span>
                <span className="text-xs bg-green-600 text-white px-2.5 py-1 rounded-full font-medium">Active</span>
              </div>
              <p className="text-2xl font-bold text-green-700">Professional Plan</p>
              <p className="text-sm text-green-600 mt-1">Unlimited students · All features · Priority support</p>
            </div>
            {[
              { label: 'Next billing date', value: 'June 1, 2026' },
              { label: 'Amount', value: '₹4,999/month' },
              { label: 'Payment method', value: 'HDFC Bank •••• 4242' },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-3 border-b border-gray-50">
                <span className="text-sm text-gray-500">{label}</span>
                <span className="text-sm font-medium text-gray-800">{value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Settings
