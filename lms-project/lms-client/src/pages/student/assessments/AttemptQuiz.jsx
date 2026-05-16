import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

const AttemptQuiz = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  return (
    <div className="space-y-4">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back to Assessments
      </button>
      <div className="card text-center py-16">
        <p className="text-2xl font-bold text-gray-300 mb-2">Quiz Attempt</p>
        <p className="text-gray-400 text-sm">Assessment ID: {id}</p>
        <p className="text-gray-400 text-sm mt-1">Coming soon...</p>
      </div>
    </div>
  )
}

export default AttemptQuiz
