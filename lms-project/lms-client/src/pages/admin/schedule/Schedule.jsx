import { useState, useEffect, useCallback } from 'react'
import { getSchedules, createSchedule, deleteSchedule } from '../../../services/scheduleService'
import { getCourses } from '../../../services/courseService'
import Table from '../../../components/ui/Table'
import Pagination from '../../../components/ui/Pagination'
import Modal from '../../../components/ui/Modal'
import toast from 'react-hot-toast'
import { Search, PlusCircle, Trash2 } from 'lucide-react'

const Schedule = () => {
  const [data, setData] = useState({ schedules: [], total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showCreate, setShowCreate] = useState(false)
  const [courses, setCourses] = useState([])
  const [form, setForm] = useState({ title: '', type: 'event', startDate: '', endDate: '', course: '', isRecurring: false })

  const fetchSchedules = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getSchedules({ search, page, limit: 10 })
      setData(result)
    } catch {
      toast.error('Failed to fetch schedule')
    } finally {
      setLoading(false)
    }
  }, [search, page])

  useEffect(() => {
    fetchSchedules()
    getCourses({ limit: 100 })
      .then((res) => setCourses(res.courses || res))
      .catch(() => toast.error('Failed to load courses'))
  }, [fetchSchedules])

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${item.title}?`)) return
    try {
      await deleteSchedule(item._id)
      toast.success('Schedule item deleted')
      fetchSchedules()
    } catch {
      toast.error('Failed to delete schedule item')
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.title || !form.startDate) {
      return toast.error('Please provide title and start date')
    }

    try {
      await createSchedule({
        title: form.title,
        type: form.type,
        startDate: form.startDate,
        endDate: form.endDate || null,
        course: form.course || null,
        isRecurring: form.isRecurring,
      })
      toast.success('Schedule item created')
      setShowCreate(false)
      setForm({ title: '', type: 'event', startDate: '', endDate: '', course: '', isRecurring: false })
      fetchSchedules()
    } catch {
      toast.error('Failed to create schedule item')
    }
  }

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'type', label: 'Type' },
    { key: 'startDate', label: 'Start', render: (row) => new Date(row.startDate).toLocaleDateString() },
    { key: 'endDate', label: 'End', render: (row) => row.endDate ? new Date(row.endDate).toLocaleDateString() : '—' },
    { key: 'course', label: 'Course', render: (row) => row.course?.title || 'General' },
    { key: 'isRecurring', label: 'Recurring', render: (row) => row.isRecurring ? 'Yes' : 'No' },
    { key: 'actions', label: 'Actions', render: (row) => (
      <button onClick={() => handleDelete(row)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
        <Trash2 size={16} />
      </button>
    ) },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Schedule</h1>
          <p className="text-sm text-gray-400 mt-1">Manage calendar items and course schedules</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <PlusCircle size={16} /> Add Schedule
        </button>
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="relative max-w-sm w-full">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="input-field pl-9"
              placeholder="Search schedule..."
            />
          </div>
          <p className="text-sm text-gray-500">Showing {data.schedules.length} of {data.total}</p>
        </div>

        <Table columns={columns} data={data.schedules} loading={loading} emptyMessage="No schedule items available" />
        <Pagination page={page} totalPages={data.totalPages} total={data.total} limit={10} onPageChange={setPage} />
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Schedule Item" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Title</span>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field mt-2"
                placeholder="Assessment deadline"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Type</span>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field mt-2"
              >
                <option value="event">Event</option>
                <option value="course">Course</option>
                <option value="holiday">Holiday</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Start date</span>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="input-field mt-2"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">End date</span>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="input-field mt-2"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-gray-700">Course (optional)</span>
              <select
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="input-field mt-2"
              >
                <option value="">General schedule</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>{course.title}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-3 md:col-span-2">
              <input
                type="checkbox"
                checked={form.isRecurring}
                onChange={(e) => setForm({ ...form, isRecurring: e.target.checked })}
                className="rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <span className="text-sm text-gray-700">Recurring event</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Schedule</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Schedule
