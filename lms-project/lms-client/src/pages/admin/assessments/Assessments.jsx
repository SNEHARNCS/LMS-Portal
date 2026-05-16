import { useState, useEffect, useCallback } from 'react'
import { getAssessments, createAssessment, deleteAssessment } from '../../../services/assessmentService'
import { getCourses } from '../../../services/courseService'
import Table from '../../../components/ui/Table'
import Pagination from '../../../components/ui/Pagination'
import Modal from '../../../components/ui/Modal'
import toast from 'react-hot-toast'
import { Search, PlusCircle, Trash2 } from 'lucide-react'

const Assessments = () => {
  const [data, setData] = useState({ assessments: [], total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showCreate, setShowCreate] = useState(false)
  const [courses, setCourses] = useState([])
  const [form, setForm] = useState({ name: '', course: '', questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctIndex: 0 })

  const fetchAssessments = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getAssessments({ search, page, limit: 10 })
      setData(result)
    } catch {
      toast.error('Failed to fetch assessments')
    } finally {
      setLoading(false)
    }
  }, [search, page])

  useEffect(() => {
    fetchAssessments()
    getCourses({ limit: 100 })
      .then((res) => setCourses(res.courses || res))
      .catch(() => toast.error('Failed to load courses'))
  }, [fetchAssessments])

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete assessment ${item.name}?`)) return
    try {
      await deleteAssessment(item._id)
      toast.success('Assessment deleted')
      fetchAssessments()
    } catch {
      toast.error('Failed to delete assessment')
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.name || !form.course || !form.questionText) {
      return toast.error('Please provide required fields')
    }

    const questions = [{
      text: form.questionText,
      options: [form.optionA, form.optionB, form.optionC, form.optionD].filter(Boolean),
      correctIndex: Number(form.correctIndex),
    }]

    try {
      await createAssessment({ name: form.name, course: form.course, questions })
      toast.success('Assessment created')
      setShowCreate(false)
      setForm({ name: '', course: '', questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctIndex: 0 })
      fetchAssessments()
    } catch {
      toast.error('Failed to create assessment')
    }
  }

  const columns = [
    { key: 'name', label: 'Assessment', render: (row) => <span className="font-medium text-gray-800">{row.name}</span> },
    { key: 'course', label: 'Course', render: (row) => row.course?.title || 'N/A' },
    { key: 'questions', label: 'Questions', render: (row) => row.questions?.length || 0 },
    { key: 'createdAt', label: 'Created', render: (row) => new Date(row.createdAt).toLocaleDateString() },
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
          <h1 className="text-2xl font-bold text-gray-800">Assessments</h1>
          <p className="text-sm text-gray-400 mt-1">Manage quizzes and course assessments</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <PlusCircle size={16} /> Add Assessment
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
              placeholder="Search assessments..."
            />
          </div>
          <p className="text-sm text-gray-500">Showing {data.assessments.length} of {data.total}</p>
        </div>

        <Table columns={columns} data={data.assessments} loading={loading} emptyMessage="No assessments created yet" />
        <Pagination page={page} totalPages={data.totalPages} total={data.total} limit={10} onPageChange={setPage} />
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Assessment" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Assessment title</span>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field mt-2"
                placeholder="Example: Final Quiz"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Course</span>
              <select
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="input-field mt-2"
              >
                <option value="">Select course</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>{course.title}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Question</span>
              <textarea
                value={form.questionText}
                onChange={(e) => setForm({ ...form, questionText: e.target.value })}
                className="input-field mt-2 min-h-[110px]"
                placeholder="Enter a question prompt"
              />
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Option A</span>
                <input
                  value={form.optionA}
                  onChange={(e) => setForm({ ...form, optionA: e.target.value })}
                  className="input-field mt-2"
                  placeholder="Option A"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Option B</span>
                <input
                  value={form.optionB}
                  onChange={(e) => setForm({ ...form, optionB: e.target.value })}
                  className="input-field mt-2"
                  placeholder="Option B"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Option C</span>
                <input
                  value={form.optionC}
                  onChange={(e) => setForm({ ...form, optionC: e.target.value })}
                  className="input-field mt-2"
                  placeholder="Option C"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Option D</span>
                <input
                  value={form.optionD}
                  onChange={(e) => setForm({ ...form, optionD: e.target.value })}
                  className="input-field mt-2"
                  placeholder="Option D"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Correct option</span>
              <select
                value={form.correctIndex}
                onChange={(e) => setForm({ ...form, correctIndex: e.target.value })}
                className="input-field mt-2"
              >
                <option value={0}>Option A</option>
                <option value={1}>Option B</option>
                <option value={2}>Option C</option>
                <option value={3}>Option D</option>
              </select>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Assessment</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Assessments
