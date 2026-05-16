import { useState, useEffect } from 'react'
import Modal from '../../../components/ui/Modal'
import { createStudent } from '../../../services/studentService'
import { getCourses } from '../../../services/courseService'
import toast from 'react-hot-toast'
import { Loader2, RefreshCw } from 'lucide-react'

const CreateStudentModal = ({ open, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', status: 'ACTIVE',
    courseMode: 'ONLINE', useCustomId: false, customId: '',
    courses: [], notes: ''
  })
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(false)
  const [previewId, setPreviewId] = useState('CI2026001')

  useEffect(() => {
    if (open) {
      getCourses().then(data => setCourses(data)).catch(() => {})
    }
  }, [open])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const toggleCourse = (courseId) => {
    setForm(prev => ({
      ...prev,
      courses: prev.courses.includes(courseId)
        ? prev.courses.filter(c => c !== courseId)
        : [...prev.courses, courseId]
    }))
  }

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#!'
    const pass = Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
    setForm(prev => ({ ...prev, password: pass }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) return toast.error('Name, email and password are required')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      await createStudent(form)
      toast.success('Student created successfully!')
      onSuccess()
      onClose()
      setForm({ name: '', email: '', phone: '', password: '', status: 'ACTIVE', courseMode: 'ONLINE', useCustomId: false, customId: '', courses: [], notes: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create student')
    } finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Create Student Account" size="lg">
      <p className="text-sm text-gray-500 -mt-2 mb-6">Add a new student to the platform</p>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Info */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Personal Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Full Name *</label>
              <input name="name" value={form.name} onChange={handleChange} className="input-field" placeholder="Enter student's full name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Email Address *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="input-field" placeholder="email@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Phone Number (Optional)</label>
              <div className="flex gap-2">
                <span className="flex items-center px-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500">+91</span>
                <input name="phone" value={form.phone} onChange={handleChange} className="input-field" placeholder="Phone number" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Status *</label>
              <select name="status" value={form.status} onChange={handleChange} className="input-field">
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Password *</label>
              <div className="flex gap-2">
                <input name="password" value={form.password} onChange={handleChange} className="input-field" placeholder="Enter a strong password" />
                <button type="button" onClick={generatePassword} className="btn-secondary flex items-center gap-1 whitespace-nowrap text-xs px-3">
                  <RefreshCw size={13} /> Generate
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">Password should be at least 6 characters with uppercase, number and special character</p>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Additional Notes</label>
              <textarea name="notes" value={form.notes} onChange={handleChange} className="input-field" rows={2} placeholder="Any additional information about the student" />
            </div>
          </div>
        </div>

        {/* Course Enrollment */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Course Enrollment</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Student ID</label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="useCustomId" value="false" checked={!form.useCustomId} onChange={() => setForm(p => ({ ...p, useCustomId: false }))} className="text-green-600" />
                  <span className="text-sm text-gray-600">Auto-generate ID</span>
                </label>
                {!form.useCustomId && <p className="text-xs text-gray-400 ml-5 font-mono bg-gray-50 px-2 py-1 rounded">CI{new Date().getFullYear()}xxx</p>}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="useCustomId" value="true" checked={form.useCustomId} onChange={() => setForm(p => ({ ...p, useCustomId: true }))} className="text-green-600" />
                  <span className="text-sm text-gray-600">Use custom ID</span>
                </label>
                {form.useCustomId && (
                  <input name="customId" value={form.customId} onChange={handleChange} className="input-field ml-5 w-[calc(100%-20px)]" placeholder="Enter custom student ID (min. 3 characters)" />
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Course Mode</label>
              <select name="courseMode" value={form.courseMode} onChange={handleChange} className="input-field">
                <option value="ONLINE">Online</option>
                <option value="OFFLINE">Offline</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>
          </div>

          <label className="block text-sm font-medium text-gray-600 mb-2">Course Selection</label>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border border-gray-100 rounded-lg p-3">
            {courses.length === 0 ? (
              <p className="text-sm text-gray-400 col-span-2">No courses available</p>
            ) : courses.map(course => (
              <label key={course._id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1.5 rounded">
                <input
                  type="checkbox"
                  checked={form.courses.includes(course._id)}
                  onChange={() => toggleCourse(course._id)}
                  className="text-green-600"
                />
                <span className="text-sm text-gray-700">{course.title}</span>
                <span className="text-xs text-gray-400">#{course.courseId}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
            {loading ? <><Loader2 size={16} className="animate-spin" /> Creating...</> : 'Create Account'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default CreateStudentModal