import { useState, useEffect } from 'react'
import { getProgrammingTasks } from '../../../services/programmingService'
import Table from '../../../components/ui/Table'
import toast from 'react-hot-toast'

const StudentProgramming = () => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getProgrammingTasks({ limit: 50 })
      .then((result) => setTasks(result.tasks || result))
      .catch(() => toast.error('Failed to load programming tasks'))
      .finally(() => setLoading(false))
  }, [])

  const columns = [
    { key: 'title', label: 'Task' },
    { key: 'language', label: 'Language' },
    { key: 'difficulty', label: 'Difficulty' },
    { key: 'dueDate', label: 'Due', render: (row) => new Date(row.dueDate).toLocaleDateString() },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Programming Tasks</h1>
        <p className="text-sm text-gray-400 mt-1">Browse your coding assignments and deadlines.</p>
      </div>
      <div className="card">
        <Table columns={columns} data={tasks} loading={loading} emptyMessage="No programming tasks found" />
      </div>
    </div>
  )
}

export default StudentProgramming
