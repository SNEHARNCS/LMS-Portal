import { useState, useEffect, useCallback } from 'react'
import { getCourses, deleteCourse } from '../../../services/courseService'
import { getCourseById } from '../../../services/courseService'
import Table from '../../../components/ui/Table'
import AddCourseModal from './AddCourseModal'
import UploadVideoModal from './UploadVideoModal'
import toast from 'react-hot-toast'
import { PlusCircle, Search, Trash2, Video, Download, IndianRupee } from 'lucide-react'

const StatusBadge = ({ status }) => {
  const styles = {
    ACTIVE: 'bg-green-100 text-green-700',
    DRAFT: 'bg-yellow-100 text-yellow-700',
    ARCHIVED: 'bg-gray-100 text-gray-500',
  }
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>{status}</span>
}

const Courses = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [showVideo, setShowVideo] = useState(false)

  const fetchCourses = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getCourses({ search })
      setCourses(data)
    } catch { toast.error('Failed to fetch courses') }
    finally { setLoading(false) }
  }, [search])

  useEffect(() => { fetchCourses() }, [fetchCourses])

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete "${course.title}"?`)) return
    try {
      await deleteCourse(course._id)
      toast.success('Course deleted')
      fetchCourses()
    } catch { toast.error('Failed to delete') }
  }

  const handleOpenVideo = async (course) => {
    try {
      const fresh = await getCourseById(course._id)
      setSelectedCourse(fresh)
      setShowVideo(true)
    } catch { toast.error('Failed to load course') }
  }

  const columns = [
    { key: 'title', label: 'Course Name', render: (row) => <span className="font-medium text-gray-800">{row.title}</span> },
    { key: 'category', label: 'Category', render: (row) => <span className="text-gray-500 text-xs">{row.category}</span> },
    {
      key: 'price', label: 'Price',
      render: (row) => (
        <span className="flex items-center gap-0.5 font-medium text-gray-700">
          <IndianRupee size={13} />{row.price.toLocaleString()}
        </span>
      )
    },
    { key: 'duration', label: 'Duration' },
    { key: 'courseId', label: 'Course ID', render: (row) => <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{row.courseId}</span> },
    { key: 'studentCount', label: 'Students', render: (row) => <span className="text-center block">{row.studentCount}</span> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions', label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => handleOpenVideo(row)} className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-500 transition-colors" title="Manage Videos">
            <Video size={14} />
          </button>
          <button onClick={() => handleDelete(row)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-500 transition-colors" title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      )
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Courses</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage your course offerings</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary flex items-center gap-2"><Download size={16} /> Export</button>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
            <PlusCircle size={16} /> Add Course
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-gray-800">All Courses</h2>
            <p className="text-xs text-gray-400">You have {courses.length} courses in total</p>
          </div>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9 w-56" placeholder="Search courses..." />
          </div>
        </div>
        <Table columns={columns} data={courses} loading={loading} emptyMessage="No courses found" />
      </div>

      <AddCourseModal open={showAdd} onClose={() => setShowAdd(false)} onSuccess={fetchCourses} />
      {selectedCourse && (
        <UploadVideoModal
          open={showVideo}
          onClose={() => setShowVideo(false)}
          course={selectedCourse}
          onSuccess={async () => {
            const fresh = await getCourseById(selectedCourse._id)
            setSelectedCourse(fresh)
            fetchCourses()
          }}
        />
      )}
    </div>
  )
}

export default Courses