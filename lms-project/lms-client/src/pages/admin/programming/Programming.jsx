import { useState, useEffect, useCallback } from 'react'
import { getProgrammingTasks, createProgrammingTask, deleteProgrammingTask } from '../../../services/programmingService'
import Table from '../../../components/ui/Table'
import Pagination from '../../../components/ui/Pagination'
import Modal from '../../../components/ui/Modal'
import toast from 'react-hot-toast'
import { Search, PlusCircle, Trash2 } from 'lucide-react'

const Programming = () => {
  const [data, setData] = useState({ tasks: [], total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', language: 'JavaScript', difficulty: 'EASY', dueDate: '', starterCode: '' })

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getProgrammingTasks({ search, page, limit: 10 })
      setData(result)
    } catch {
      toast.error('Failed to fetch programming tasks')
    } finally {
      setLoading(false)
    }
  }, [search, page])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${item.title}?`)) return
    try {
      await deleteProgrammingTask(item._id)
      toast.success('Task deleted')
      fetchTasks()
    } catch {
      toast.error('Failed to delete task')
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description || !form.dueDate) {
      return toast.error('Please provide title, description, and due date')
    }

    try {
      await createProgrammingTask(form)
      toast.success('Programming task created')
      setShowCreate(false)
      setForm({ title: '', description: '', language: 'JavaScript', difficulty: 'EASY', dueDate: '', starterCode: '' })
      fetchTasks()
    } catch {
      toast.error('Failed to create programming task')
    }
  }

  const columns = [
    { key: 'title', label: 'Task' },
    { key: 'language', label: 'Language' },
    { key: 'difficulty', label: 'Difficulty' },
    { key: 'dueDate', label: 'Due', render: (row) => new Date(row.dueDate).toLocaleDateString() },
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
          <h1 className="text-2xl font-bold text-gray-800">Programming Tasks</h1>
          <p className="text-sm text-gray-400 mt-1">Create and manage coding assignments</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <PlusCircle size={16} /> Add Task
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
              placeholder="Search programming tasks..."
            />
          </div>
          <p className="text-sm text-gray-500">Showing {data.tasks.length} of {data.total}</p>
        </div>

        <Table columns={columns} data={data.tasks} loading={loading} emptyMessage="No programming tasks available" />
        <Pagination page={page} totalPages={data.totalPages} total={data.total} limit={10} onPageChange={setPage} />
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Programming Task" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Title</span>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field mt-2"
                placeholder="Example: Binary Search Practice"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Language</span>
              <select
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className="input-field mt-2"
              >
                <option>JavaScript</option>
                <option>Python</option>
                <option>Java</option>
                <option>C++</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Difficulty</span>
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="input-field mt-2"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Due date</span>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="input-field mt-2"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-gray-700">Description</span>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field mt-2 min-h-[110px]"
                placeholder="Describe the coding challenge"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-gray-700">Starter code (optional)</span>
              <textarea
                value={form.starterCode}
                onChange={(e) => setForm({ ...form, starterCode: e.target.value })}
                className="input-field mt-2 min-h-[110px] font-mono text-xs"
                placeholder="function solve() {\n  // Your code here\n}"
              />
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Task</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Programming
