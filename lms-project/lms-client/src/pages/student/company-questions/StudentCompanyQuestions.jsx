import { useState, useEffect } from 'react'
import { getCompanies, getCompanyQuestions } from '../../../services/companyService'
import toast from 'react-hot-toast'
import { Building2, Search, MessageSquare, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'

const StudentCompanyQuestions = () => {
  const [companies, setCompanies] = useState([])
  const [selected, setSelected] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [qLoading, setQLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(new Set())

  useEffect(() => {
    getCompanies()
      .then(setCompanies)
      .catch(() => toast.error('Failed to load companies'))
      .finally(() => setLoading(false))
  }, [])

  const handleSelect = async (company) => {
    setSelected(company)
    setExpanded(new Set())
    setQLoading(true)
    try {
      const data = await getCompanyQuestions(company._id)
      setQuestions(data.questions)
    } catch { toast.error('Failed to load questions') }
    finally { setQLoading(false) }
  }

  const toggleExpand = (id) => {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const filtered = companies.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Company Questions</h1>
        <p className="text-sm text-gray-400 mt-0.5">Explore interview questions by company</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Company List */}
        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <Building2 size={16} className="text-gray-500" />
            <span className="text-sm font-semibold text-gray-700">Companies</span>
          </div>
          <div className="relative mb-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-8 text-sm py-1.5"
              placeholder="Search companies..."
            />
          </div>
          <div className="space-y-1">
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="animate-spin text-green-600" size={20} /></div>
            ) : filtered.map(company => (
              <div
                key={company._id}
                onClick={() => handleSelect(company)}
                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                  selected?._id === company._id ? 'bg-green-600 text-white' : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Building2 size={14} />
                  <span className="text-sm font-medium">{company.name}</span>
                </div>
                <span className={`text-xs ${selected?._id === company._id ? 'text-green-100' : 'text-gray-400'}`}>
                  {company.questionCount}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Questions */}
        <div className="col-span-2 card">
          {!selected ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-300">
              <MessageSquare size={48} className="mb-3" />
              <p className="text-sm">Click on a company to view its questions</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare size={16} className="text-green-600" />
                <h2 className="text-base font-semibold text-gray-800">Questions for {selected.name}</h2>
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{questions.length}</span>
              </div>

              {qLoading ? (
                <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={24} /></div>
              ) : questions.length === 0 ? (
                <div className="text-center py-12 text-gray-400">No questions available for this company yet</div>
              ) : (
                <div className="space-y-2">
                  {questions.map((q, i) => (
                    <div key={q._id} className="border border-gray-100 rounded-xl overflow-hidden">
                      <button
                        onClick={() => toggleExpand(q._id)}
                        className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium flex-shrink-0">Q{i + 1}</span>
                          <span className="text-sm font-medium text-gray-800">{q.question}</span>
                        </div>
                        {expanded.has(q._id) ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />}
                      </button>
                      {expanded.has(q._id) && q.answer && (
                        <div className="px-4 pb-4">
                          <div className="bg-green-50 border border-green-100 rounded-lg p-3">
                            <p className="text-xs font-medium text-green-700 mb-1">Answer:</p>
                            <p className="text-sm text-gray-700">{q.answer}</p>
                          </div>
                        </div>
                      )}
                      {expanded.has(q._id) && !q.answer && (
                        <div className="px-4 pb-4">
                          <p className="text-xs text-gray-400 italic">No answer provided yet</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default StudentCompanyQuestions
