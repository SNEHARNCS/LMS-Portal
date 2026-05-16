import { useState, useEffect } from 'react'
import { getSchedules } from '../../services/scheduleService'
import Table from '../../components/ui/Table'
import toast from 'react-hot-toast'

const Schedule = () => {
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getSchedules({ limit: 50 })
      .then((result) => setSchedules(result.schedules || result))
      .catch(() => toast.error('Failed to load schedule'))
      .finally(() => setLoading(false))
  }, [])

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'type', label: 'Type' },
    { key: 'startDate', label: 'Start', render: (row) => new Date(row.startDate).toLocaleDateString() },
    { key: 'endDate', label: 'End', render: (row) => row.endDate ? new Date(row.endDate).toLocaleDateString() : '—' },
    { key: 'course', label: 'Course', render: (row) => row.course?.title || 'General' },
    { key: 'isRecurring', label: 'Recurring', render: (row) => row.isRecurring ? 'Yes' : 'No' },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Schedule</h1>
        <p className="text-sm text-gray-400 mt-1">View upcoming classes, deadlines, and events.</p>
      </div>
      <div className="card">
        <Table columns={columns} data={schedules} loading={loading} emptyMessage="No schedule items available" />
      </div>
    </div>
  )
}

export default Schedule
