import { useState, useEffect } from 'react'
import {
  getCompanies, createCompany, deleteCompany,
  getCompanyQuestions, addQuestion, updateQuestion, deleteQuestion,
  uploadQuestionsPDF
} from '../../../services/companyService'
import toast from 'react-hot-toast'
import {
  Building2, Plus, Trash2, Search, Loader2,
  MessageSquare, ChevronRight, Save, X, Pencil, FileUp
} from 'lucide-react'

const CompanyQuestions = () => {
  const [companies, setCompanies] = useState([])
  const [selected, setSelected] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [qLoading, setQLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [newCompany, setNewCompany] = useState('')
  const [addingCompany, setAddingCompany] = useState(false)
  const [newQ, setNewQ] = useState({ question: '', answer: '' })
  const [editingQ, setEditingQ] = useState(null)
  const [savingQ, setSavingQ] = useState(false)

  useEffect(() => {
    getCompanies()
      .then(setCompanies)
      .catch(() => toast.error('Failed to load companies'))
      .finally(() => setLoading(false))
  }, [])

  const handleCreateCompany = async (e) => {
    e.preventDefault()
    if (!newCompany.trim()) return
    setAddingCompany(true)
    try {
      const company = await createCompany(newCompany.trim())
      setCompanies(prev => [...prev, { ...company, questionCount: 0 }])
      setNewCompany('')
      toast.success('Company added!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add company')
    } finally { setAddingCompany(false) }
  }

  const handleDeleteCompany = async (company, e) => {
    e.stopPropagation()
    if (!window.confirm(`Delete ${company.name}?`)) return
    try {
      await deleteCompany(company._id)
      setCompanies(prev => prev.filter(c => c._id !== company._id))
      if (selected?._id === company._id) { setSelected(null); setQuestions([]) }
      toast.success('Company deleted')
    } catch { toast.error('Failed to delete') }
  }

  const handleSelectCompany = async (company) => {
    setSelected(company)
    setQLoading(true)
    try {
      const data = await getCompanyQuestions(company._id)
      setQuestions(data.questions)
    } catch { toast.error('Failed to load questions') }
    finally { setQLoading(false) }
  }

  const handleAddQuestion = async (e) => {
    e.preventDefault()
    if (!newQ.question.trim()) return toast.error('Question is required')
    setSavingQ(true)
    try {
      const updated = await addQuestion(selected._id, newQ)
      setQuestions(updated.questions)
      setCompanies(prev => prev.map(c => c._id === selected._id
        ? { ...c, questionCount: updated.questions.length } : c))
      setNewQ({ question: '', answer: '' })
      toast.success('Question added!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add question')
    } finally { setSavingQ(false) }
  }

  const handleUpdateQuestion = async (qId) => {
    setSavingQ(true)
    try {
      const updated = await updateQuestion(selected._id, qId, editingQ)
      setQuestions(updated.questions)
      setEditingQ(null)
      toast.success('Question updated!')
    } catch { toast.error('Failed to update') }
    finally { setSavingQ(false) }
  }

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Delete this question?')) return
    try {
      const updated = await deleteQuestion(selected._id, qId)
      setQuestions(updated.questions)
      setCompanies(prev => prev.map(c => c._id === selected._id
        ? { ...c, questionCount: updated.questions.length } : c))
      toast.success('Question deleted')
    } catch { toast.error('Failed to delete') }
  }

  const filteredCompanies = companies.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Company Questions</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage interview questions by company</p>
      </div>

      <div className="grid grid-cols-3 gap-4 h-[calc(100vh-220px)]">
        {/* Company List */}
        <div className="card flex flex-col overflow-hidden">
          {/* Add Company */}
          <form onSubmit={handleCreateCompany} className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Building2 size={16} className="text-gray-500" />
              <span className="text-sm font-semibold text-gray-700">Add New Company</span>
            </div>
            <div className="flex gap-2">
              <input
                value={newCompany}
                onChange={e => setNewCompany(e.target.value)}
                className="input-field flex-1 text-sm"
                placeholder="Enter company name"
              />
              <button type="submit" disabled={addingCompany} className="btn-primary px-3 text-sm whitespace-nowrap">
                {addingCompany ? <Loader2 size={14} className="animate-spin" /> : '+ Add'}
              </button>
            </div>
          </form>

          {/* Search */}
          <div className="relative mb-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-8 text-sm py-1.5"
              placeholder="Search..."
            />
          </div>

          <div className="flex items-center gap-2 mb-3">
            <Building2 size={14} className="text-gray-400" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Companies</span>
          </div>

          {/* Company Items */}
          <div className="flex-1 overflow-y-auto space-y-1">
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="animate-spin text-green-600" size={20} /></div>
            ) : filteredCompanies.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No companies found</p>
            ) : filteredCompanies.map(company => (
              <div
                key={company._id}
                onClick={() => handleSelectCompany(company)}
                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                  selected?._id === company._id
                    ? 'bg-green-600 text-white'
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Building2 size={15} />
                  <span className="text-sm font-medium">{company.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs ${selected?._id === company._id ? 'text-green-100' : 'text-gray-400'}`}>
                    {company.questionCount}
                  </span>
                  <button
                    onClick={(e) => handleDeleteCompany(company, e)}
                    className={`p-1 rounded transition-colors ${
                      selected?._id === company._id
                        ? 'hover:bg-green-700 text-green-100'
                        : 'hover:bg-red-50 text-red-400'
                    }`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Questions Panel */}
        <div className="col-span-2 card flex flex-col overflow-hidden">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center flex-col gap-3 text-gray-300">
              <MessageSquare size={48} />
              <p className="text-sm">Select a company to manage questions</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MessageSquare size={16} className="text-green-600" />
                  <h2 className="text-base font-semibold text-gray-800">Questions for {selected.name}</h2>
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{questions.length}</span>
                </div>
              </div>

              {/* Add Question Form */}
              <form onSubmit={handleAddQuestion} className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-sm font-medium text-gray-700 mb-3">Add New Question</p>
                <input
                  value={newQ.question}
                  onChange={e => setNewQ(p => ({ ...p, question: e.target.value }))}
                  className="input-field mb-2 text-sm"
                  placeholder="Enter question"
                />
                <textarea
                  value={newQ.answer}
                  onChange={e => setNewQ(p => ({ ...p, answer: e.target.value }))}
                  className="input-field mb-3 text-sm"
                  rows={2}
                  placeholder="Enter answer (optional)"
                />
                <button type="submit" disabled={savingQ} className="btn-primary text-sm flex items-center gap-2">
                  {savingQ ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  Add Question
                </button>

                {/* PDF Upload */}
                <label className="btn-secondary text-sm flex items-center gap-2 cursor-pointer">
                  <FileUp size={14} />
                  Upload PDF
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files[0]
                      if (!file) return
                      if (file.size > 10 * 1024 * 1024) return toast.error('PDF must be under 10MB')
                      setSavingQ(true)
                      try {
                        const result = await uploadQuestionsPDF(selected._id, file)
                        toast.success(`PDF uploaded: ${result.filename}`)
                      } catch (err) {
                        toast.error(err.response?.data?.message || 'Upload failed')
                      } finally { setSavingQ(false); e.target.value = '' }
                    }}
                  />
                </label>
              </form>

              {/* Question List */}
              <div className="flex-1 overflow-y-auto space-y-3">
                {qLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="animate-spin text-green-600" size={24} /></div>
                ) : questions.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <MessageSquare size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No questions added yet</p>
                  </div>
                ) : questions.map((q, i) => (
                  <div key={q._id} className="border border-gray-100 rounded-xl p-4">
                    {editingQ?._id === q._id ? (
                      <div className="space-y-2">
                        <input
                          value={editingQ.question}
                          onChange={e => setEditingQ(p => ({ ...p, question: e.target.value }))}
                          className="input-field text-sm"
                        />
                        <textarea
                          value={editingQ.answer}
                          onChange={e => setEditingQ(p => ({ ...p, answer: e.target.value }))}
                          className="input-field text-sm"
                          rows={2}
                        />
                        <div className="flex gap-2">
                          <button onClick={() => handleUpdateQuestion(q._id)} disabled={savingQ} className="btn-primary text-sm px-3 py-1.5 flex items-center gap-1">
                            <Save size={13} /> Save
                          </button>
                          <button onClick={() => setEditingQ(null)} className="btn-secondary text-sm px-3 py-1.5 flex items-center gap-1">
                            <X size={13} /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between">
                          <div className="flex-1 pr-4">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Q{i + 1}</span>
                              <p className="text-sm font-medium text-gray-800">{q.question}</p>
                            </div>
                            {q.answer && (
                              <p className="text-xs text-gray-500 ml-8 bg-gray-50 p-2 rounded-lg">{q.answer}</p>
                            )}
                          </div>
                          <div className="flex gap-1.5 flex-shrink-0">
                            <button
                              onClick={() => setEditingQ({ _id: q._id, question: q.question, answer: q.answer || '' })}
                              className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-500 transition-colors"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteQuestion(q._id)}
                              className="p-1.5 hover:bg-red-50 rounded-lg text-red-500 transition-colors"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default CompanyQuestions
