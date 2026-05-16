import { useState } from 'react'
import Modal from '../../../components/ui/Modal'
import { createCourse } from '../../../services/courseService'
import toast from 'react-hot-toast'
import { Loader2 } from 'lucide-react'

const CATEGORIES = [
  'Cloud Computing',
  'Web Development',
  'Data Science',
  'Mobile Development',
  'AWS Certificate Training',
  'Java Full-Stack Training',
  'Python Full-Stack Training',
  'DevOps Training',
  'Google Cloud Platform Training',
  'Data Analytics Training',
  'Kubernetes Training',
  'Azure Certificate Training',
]

const AddCourseModal = ({ open, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    title: '', category: '', price: '', duration: '',
    status: 'ACTIVE', description: ''
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.category || !form.price || !form.duration) return toast.error('Please fill all required fields')
    setLoading(true)
    try {
      await createCourse({ ...form, price: parseFloat(form.price) })
      toast.success('Course created!')
      onSuccess()
      onClose()
      setForm({ title: '', category: '', price: '', duration: '', status: 'ACTIVE', description: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create course')
    } finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add New Course">
      <p className="text-sm text-gray-500 -mt-2 mb-5">Create a new course to offer to your students. All fields are required except description.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Course Title *</label>
          <input name="title" value={form.title} onChange={handleChange} className="input-field" placeholder="Enter course title" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Category *</label>
            <select name="category" value={form.category} onChange={handleChange} className="input-field">
              <option value="">Select category</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Price (₹) *</label>
            <input name="price" type="number" value={form.price} onChange={handleChange} className="input-field" placeholder="Enter price" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Duration *</label>
            <input name="duration" value={form.duration} onChange={handleChange} className="input-field" placeholder="e.g. 12 weeks" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Status *</label>
            <select name="status" value={form.status} onChange={handleChange} className="input-field">
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Description (Optional)</label>
          <textarea name="description" value={form.description} onChange={handleChange} className="input-field" rows={3} placeholder="Enter course description" />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
            {loading ? <><Loader2 size={16} className="animate-spin" />Creating...</> : 'Create Course'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default AddCourseModal