import { useState, useEffect, useCallback } from 'react'
import { getStudents, deleteStudent, exportStudents } from '../../../services/studentService'
import Table from '../../../components/ui/Table'
import Pagination from '../../../components/ui/Pagination'
import CreateStudentModal from './CreateStudentModal'
import toast from 'react-hot-toast'
import { UserPlus, Download, Search, Trash2, Pencil, FileSpreadsheet, FileText } from 'lucide-react'
import { format } from 'date-fns'

const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
    status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
  }`}>{status}</span>
)

const Students = () => {
  const [data, setData] = useState({ students: [], total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showCreate, setShowCreate] = useState(false)
  const [showExport, setShowExport] = useState(false)

  const fetchStudents = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getStudents({ search, page, limit: 10 })
      setData(result)
    } catch {
      toast.error('Failed to fetch students')
    } finally { setLoading(false) }
  }, [search, page])

  useEffect(() => { fetchStudents() }, [fetchStudents])

  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.name}? This cannot be undone.`)) return
    try {
      await deleteStudent(student._id)
      toast.success('Student deleted')
      fetchStudents()
    } catch { toast.error('Failed to delete student') }
  }

  const handleExport = async (format) => {
    setShowExport(false)
    try {
      await exportStudents(format)
      toast.success(`Exported as ${format.toUpperCase()}`)
    } catch { toast.error('Export failed') }
  }

  const columns = [
    {
      key: 'name', label: 'Name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">{row.name?.charAt(0)}</span>
          </div>
          <span className="font-medium text-gray-800">{row.name}</span>
        </div>
      )
    },
    { key: 'email', label: 'Username' },
    { key: 'studentId', label: 'Student ID', render: (row) => <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{row.studentId}</span> },
    { key: 'coursesEnrolled', label: 'Courses Enrolled', render: (row) => <span className="text-center block">{row.coursesEnrolled}</span> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'createdAt', label: 'Joined Date',
      render: (row) => <span className="text-gray-500 text-xs">{format(new Date(row.createdAt), 'dd MMM yyyy')}</span>
    },
    {
      key: 'actions', label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-500">
            <Pencil size={14} />
          </button>
          <button onClick={() => handleDelete(row)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-500">
            <Trash2 size={14} />
          </button>
        </div>
      )
    },
  ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Students</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage all student accounts</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <button onClick={() => setShowExport(!showExport)} className="btn-secondary flex items-center gap-2">
              <Download size={16} /> Export
            </button>
            {showExport && (
              <div className="absolute right-0 top-full mt-1 bg-white rounded-xl border border-gray-100 shadow-lg z-10 overflow-hidden w-44">
                <button onClick={() => handleExport('xlsx')} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                  <FileSpreadsheet size={16} className="text-green-600" /> Excel (.xlsx)
                </button>
                <button onClick={() => handleExport('csv')} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                  <FileText size={16} className="text-blue-600" /> CSV (.csv)
                </button>
              </div>
            )}
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
            <UserPlus size={16} /> Add Student
          </button>
        </div>
      </div>

      {/* Search + Table */}
      <div className="card">
        <div className="flex items-center gap-4 mb-4">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              className="input-field pl-9"
              placeholder="Search students..."
            />
          </div>
          <span className="text-sm text-gray-500">
            Show: 10 &nbsp;·&nbsp; Showing {data.students.length} of {data.total}
          </span>
        </div>

        <Table columns={columns} data={data.students} loading={loading} emptyMessage="No students found" />
        <Pagination page={page} totalPages={data.totalPages} total={data.total} limit={10} onPageChange={setPage} />
      </div>

      <CreateStudentModal open={showCreate} onClose={() => setShowCreate(false)} onSuccess={fetchStudents} />
    </div>
  )
}

export default Students