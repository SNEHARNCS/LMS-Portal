import { useState, useEffect } from 'react'
import { getAssessments } from '../../services/assessmentService'
import Table from '../../components/ui/Table'
import toast from 'react-hot-toast'

const Assessments = () => {
  const [assessments, setAssessments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getAssessments({ limit: 50 })
      .then((result) => setAssessments(result.assessments || result))
      .catch(() => toast.error('Failed to load assessments'))
      .finally(() => setLoading(false))
  }, [])

  const columns = [
    { key: 'name', label: 'Assessment' },
    { key: 'course', label: 'Course', render: (row) => row.course?.title || 'N/A' },
    { key: 'questions', label: 'Questions', render: (row) => row.questions?.length || 0 },
    { key: 'createdAt', label: 'Created', render: (row) => new Date(row.createdAt).toLocaleDateString() },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Assessments</h1>
        <p className="text-sm text-gray-400 mt-1">Review your available assessments and start when ready.</p>
      </div>
      <div className="card">
        <Table columns={columns} data={assessments} loading={loading} emptyMessage="No assessments available" />
      </div>
    </div>
  )
}

export default Assessments
