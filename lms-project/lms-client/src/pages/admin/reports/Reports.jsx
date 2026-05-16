import { useState, useEffect } from 'react'
import { getOverviewReport, getChartData, exportReport } from '../../../services/reportService'
import toast from 'react-hot-toast'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'
import {
  Download, Users, BookOpen, ClipboardCheck,
  FileText, Loader2, FileSpreadsheet
} from 'lucide-react'

const COLORS = ['#16a34a', '#2563eb', '#d97706', '#dc2626']

const Reports = () => {
  const [overview, setOverview] = useState(null)
  const [chartData, setChartData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState('')

  useEffect(() => {
    Promise.all([getOverviewReport(), getChartData()])
      .then(([o, c]) => { setOverview(o); setChartData(c) })
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false))
  }, [])

  const handleExport = async (type, format) => {
    setExporting(`${type}-${format}`)
    try {
      await exportReport(type, format)
      toast.success(`${type} report exported!`)
    } catch { toast.error('Export failed') }
    finally { setExporting('') }
  }

  const scoreData = chartData?.scoreRanges
    ? Object.entries(chartData.scoreRanges).map(([range, count]) => ({ range, count }))
    : []

  if (loading) return (
    <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Reports & Analytics</h1>
        <p className="text-sm text-gray-400 mt-0.5">Overview of your institution's performance</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Total Students', value: overview?.students?.total, sub: `${overview?.students?.active} active`, color: 'bg-blue-500' },
          { icon: BookOpen, label: 'Total Courses', value: overview?.courses?.total, sub: `${overview?.courses?.active} active`, color: 'bg-green-500' },
          { icon: ClipboardCheck, label: 'Attendance Rate', value: `${overview?.attendance?.rate}%`, sub: `${overview?.attendance?.present} present`, color: 'bg-orange-500' },
          { icon: FileText, label: 'Assessments', value: overview?.assessments, sub: `${overview?.enrollments} enrollments`, color: 'bg-purple-500' },
        ].map(({ icon: Icon, label, value, sub, color }) => (
          <div key={label} className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{label}</p>
              <div className={`p-2 rounded-lg ${color}`}><Icon size={16} className="text-white" /></div>
            </div>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
            <p className="text-xs text-gray-400">{sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Attendance — Last 7 Days</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData?.attendanceData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="present" fill="#16a34a" name="Present" radius={[4, 4, 0, 0]} />
              <Bar dataKey="absent" fill="#fca5a5" name="Absent" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Enrollment by Course</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData?.enrollmentData || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={90} />
              <Tooltip />
              <Bar dataKey="students" fill="#2563eb" name="Students" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Quiz Score Distribution</h2>
          {scoreData.every(d => d.count === 0) ? (
            <div className="flex items-center justify-center h-40 text-gray-400">No quiz attempts yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={scoreData} dataKey="count" nameKey="range" cx="50%" cy="50%" outerRadius={70}
                  label={({ range, count }) => count > 0 ? `${range}: ${count}` : ''}>
                  {scoreData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="col-span-2 card">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Institution Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Active Students', value: overview?.students?.active, icon: '👨‍🎓' },
              { label: 'Inactive Students', value: overview?.students?.inactive, icon: '⏸' },
              { label: 'Total Teachers', value: overview?.teachers, icon: '👩‍🏫' },
              { label: 'Active Courses', value: overview?.courses?.active, icon: '📚' },
              { label: 'Total Enrollments', value: overview?.enrollments, icon: '📋' },
              { label: 'Total Assessments', value: overview?.assessments, icon: '📝' },
            ].map(({ label, value, icon }) => (
              <div key={label} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <span className="text-2xl">{icon}</span>
                <div>
                  <p className="text-xl font-bold text-gray-800">{value ?? 0}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-800 mb-1">Export Reports</h2>
        <p className="text-sm text-gray-400 mb-4">Download detailed reports in Excel or CSV format</p>
        <div className="grid grid-cols-3 gap-4">
          {[
            { type: 'students', label: 'Students Report', sub: 'All students with enrollment & attendance data', icon: Users },
            { type: 'attendance', label: 'Attendance Report', sub: 'Complete attendance history for all students', icon: ClipboardCheck },
            { type: 'assessments', label: 'Assessments Report', sub: 'Quiz results and scores for all students', icon: FileText },
          ].map(({ type, label, sub, icon: Icon }) => (
            <div key={type} className="border border-gray-100 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <Icon size={16} className="text-green-600" />
                </div>
                <p className="text-sm font-semibold text-gray-800">{label}</p>
              </div>
              <p className="text-xs text-gray-400 mb-4">{sub}</p>
              <div className="flex gap-2">
                <button onClick={() => handleExport(type, 'xlsx')} disabled={!!exporting}
                  className="btn-primary flex-1 text-xs py-2 flex items-center justify-center gap-1">
                  {exporting === `${type}-xlsx` ? <Loader2 size={12} className="animate-spin" /> : <FileSpreadsheet size={12} />}
                  Excel
                </button>
                <button onClick={() => handleExport(type, 'csv')} disabled={!!exporting}
                  className="btn-secondary flex-1 text-xs py-2 flex items-center justify-center gap-1">
                  {exporting === `${type}-csv` ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />}
                  CSV
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Reports
