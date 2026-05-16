import { useState, useEffect } from 'react'
import { getAssessments, getMyAttempts } from '../../../services/assessmentService'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Loader2, PlayCircle, CheckCircle, Clock, FileText, Trophy } from 'lucide-react'

const StudentAssessments = () => {
  const [assessments, setAssessments] = useState([])
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('available')
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([getAssessments(), getMyAttempts()])
      .then(([a, att]) => {
        setAssessments(Array.isArray(a) ? a : a?.assessments || [])
        setAttempts(att || [])
      })
      .catch(() => toast.error('Failed to load assessments'))
      .finally(() => setLoading(false))
  }, [])

  // separate available from attempted using hasAttempted flag
  const available = assessments.filter(a => !a.hasAttempted)
  const completed = attempts

  const ScoreBadge = ({ percentage }) => (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
      percentage >= 80 ? 'bg-green-100 text-green-700' :
      percentage >= 60 ? 'bg-yellow-100 text-yellow-700' :
      'bg-red-100 text-red-700'
    }`}>{percentage}%</span>
  )

  if (loading) return (
    <div className="flex justify-center py-12">
      <Loader2 className="animate-spin text-green-600" size={28} />
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Assessments</h1>
          <p className="text-sm text-gray-400 mt-0.5">Take quizzes and track your results</p>
        </div>
        <div className="flex gap-3 text-sm">
          <div className="stat-card py-2 px-4 text-center">
            <p className="text-lg font-bold text-green-600">{available.length}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </div>
          <div className="stat-card py-2 px-4 text-center">
            <p className="text-lg font-bold text-blue-600">{completed.length}</p>
            <p className="text-xs text-gray-400">Completed</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {[
          { key: 'available', label: `Available (${available.length})` },
          { key: 'completed', label: `Completed (${completed.length})` },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >{t.label}</button>
        ))}
      </div>

      {/* Available Assessments */}
      {tab === 'available' && (
        <div className="space-y-3">
          {available.length === 0 ? (
            <div className="card text-center py-12">
              <Trophy size={40} className="mx-auto text-gray-200 mb-3" />
              <p className="text-gray-500 font-medium">All caught up!</p>
              <p className="text-sm text-gray-400 mt-1">No pending assessments at the moment</p>
            </div>
          ) : available.map(a => (
            <div key={a._id} className="card hover:border-green-100 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileText size={22} className="text-orange-600" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-green-600 mb-0.5">Course: {a.course?.title}</p>
                    <h3 className="font-semibold text-gray-800">Topic: {a.name}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock size={12} /> {a.questionCount} questions
                      </span>
                    </div>
                  </div>
                </div>
                {/* SUBMIT / ATTEMPT BUTTON */}
                <button
                  onClick={() => navigate(`/student/assessments/${a._id}/attempt`)}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <PlayCircle size={16} /> Attempt Quiz
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Completed Assessments */}
      {tab === 'completed' && (
        <div className="space-y-3">
          {completed.length === 0 ? (
            <div className="card text-center py-12 text-gray-400">
              <p>No completed assessments yet</p>
              <button onClick={() => setTab('available')} className="text-green-600 text-sm mt-2 hover:underline">
                Take your first quiz →
              </button>
            </div>
          ) : completed.map(a => (
            <div key={a._id} className="card flex items-center justify-between hover:border-green-100 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <CheckCircle size={22} className="text-green-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400 mb-0.5">Course: {a.course?.title}</p>
                  <h3 className="font-semibold text-gray-800">{a.name}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Score: <span className="font-semibold">{a.score}</span> / {a.total}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <ScoreBadge percentage={a.percentage} />
                <button
                  onClick={() => navigate(`/student/assessments/${a._id}/results`)}
                  className="btn-secondary text-sm py-1.5"
                >View Results</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default StudentAssessments
