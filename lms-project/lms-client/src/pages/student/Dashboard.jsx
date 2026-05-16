import { useEffect, useState } from 'react'
import { BookOpen, CheckCircle, Clock, FileText, Loader2, XCircle, Minus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { getMyAttendance } from '../../services/attendanceService'
import { getCourses } from '../../services/courseService'
import { getAssessments } from '../../services/assessmentService'
import toast from 'react-hot-toast'

const StudentDashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [attendance, setAttendance] = useState(null)
  const [courses, setCourses] = useState([])
  const [assessments, setAssessments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getMyAttendance(),
      getCourses(),
      getAssessments()
    ]).then(([att, crs, ass]) => {
      setAttendance(att)
      setCourses(Array.isArray(crs) ? crs : crs?.courses || [])
      setAssessments(Array.isArray(ass) ? ass : ass?.assessments || [])
    }).catch(() => toast.error('Failed to load dashboard'))
    .finally(() => setLoading(false))
  }, [])

  const pendingAssessments = assessments.filter(a => !a.hasAttempted)

  const stats = [
    { icon: BookOpen, label: 'Enrolled Courses', value: courses.length, sub: 'Active courses', color: 'bg-blue-500' },
    { icon: CheckCircle, label: 'Completed Lessons', value: courses.reduce((s, c) => s + (c.videos?.length || 0), 0), sub: 'Across all courses', color: 'bg-green-500' },
    { icon: Clock, label: 'Attendance', value: `${attendance?.percentage || 0}%`, sub: 'Overall rate', color: 'bg-orange-500' },
    { icon: FileText, label: 'Assessments', value: pendingAssessments.length, sub: 'Pending assessments', color: 'bg-purple-500' },
  ]

  if (loading) return (
    <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Welcome back, {user?.name}!</h2>
        <p className="text-sm text-gray-400 mt-0.5">Here's your learning progress</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, sub, color }) => (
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Attendance — FIXED */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-800 mb-1">Weekly Attendance</h3>
          <p className="text-xs text-gray-400 mb-4">Your attendance for this week</p>
          <div className="flex gap-2">
            {(attendance?.weekDays || []).map((day, i) => (
              <div key={day.date || i} className="flex-1 text-center">
                <p className="text-xs text-gray-400 mb-2">{day.day}</p>
                <div className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center ${
                  day.present === true ? 'bg-green-100' :
                  day.present === false ? 'bg-red-100' : 'bg-gray-100'
                }`}>
                  {day.present === true
                    ? <CheckCircle size={16} className="text-green-600" />
                    : day.present === false
                    ? <XCircle size={16} className="text-red-400" />
                    : <Minus size={16} className="text-gray-300" />
                  }
                </div>
                <p className="text-xs mt-1 text-gray-500 font-medium">{day.dayNum}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-100">
            <span className="text-xs text-gray-500">
              Present: <span className="font-semibold text-green-600">{attendance?.present || 0}</span>
            </span>
            <span className="text-xs text-gray-500">
              Absent: <span className="font-semibold text-red-500">{attendance?.absent || 0}</span>
            </span>
            <button
              onClick={() => navigate('/student/attendance')}
              className="ml-auto text-xs text-green-600 hover:underline font-medium"
            >View Full Attendance</button>
          </div>
        </div>

        {/* My Courses — FIXED View Button */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-800 mb-1">My Courses</h3>
          <p className="text-xs text-gray-400 mb-4">Continue where you left off</p>
          {courses.length === 0 ? (
            <div className="text-center py-6 text-gray-400">
              <BookOpen size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">No courses enrolled yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {courses.slice(0, 3).map(course => (
                <div key={course._id} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                  <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen size={18} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{course.title}</p>
                    <p className="text-xs text-gray-400">{course.category}</p>
                  </div>
                  {/* FIXED: now navigates correctly */}
                  <button
                    onClick={() => navigate('/student/courses')}
                    className="text-xs text-green-600 font-semibold hover:underline flex-shrink-0"
                  >View</button>
                </div>
              ))}
              {courses.length > 3 && (
                <button
                  onClick={() => navigate('/student/courses')}
                  className="text-xs text-green-600 hover:underline w-full text-center"
                >+{courses.length - 3} more courses</button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pending Assessments */}
      {pendingAssessments.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-gray-800">Pending Assessments</h3>
            <button onClick={() => navigate('/student/assessments')} className="text-xs text-green-600 hover:underline">View all</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pendingAssessments.slice(0, 4).map(a => (
              <div key={a._id} className="flex items-center justify-between p-3 border border-orange-100 bg-orange-50 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-gray-800">{a.name}</p>
                  <p className="text-xs text-gray-500">{a.course?.title} · {a.questionCount} questions</p>
                </div>
                <button
                  onClick={() => navigate(`/student/assessments/${a._id}/attempt`)}
                  className="text-xs bg-orange-500 text-white px-3 py-1.5 rounded-lg hover:bg-orange-600 transition-colors font-medium"
                >Start</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentDashboard
