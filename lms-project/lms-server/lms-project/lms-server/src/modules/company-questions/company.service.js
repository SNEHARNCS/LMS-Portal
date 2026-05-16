const Company = require('./company.model')

const getAllCompanies = async (search) => {
  const query = search ? { name: { $regex: search, $options: 'i' } } : {}
  return Company.find(query)
    .select('name createdAt')
    .lean()
    .then(companies => companies.map(c => ({
      ...c,
      questionCount: 0 // we'll populate separately if needed
    })))
}

const getAllCompaniesWithCount = async (search) => {
  const query = search ? { name: { $regex: search, $options: 'i' } } : {}
  const companies = await Company.find(query).sort({ name: 1 })
  return companies.map(c => ({
    _id: c._id,
    name: c.name,
    questionCount: c.questions.length,
    createdAt: c.createdAt
  }))
}

const createCompany = async (name) => {
  if (!name || name.trim().length < 2)
    throw { status: 400, message: 'Company name must be at least 2 characters' }
  const existing = await Company.findOne({ name: { $regex: `^${name.trim()}$`, $options: 'i' } })
  if (existing) throw { status: 400, message: 'Company already exists' }
  return Company.create({ name: name.trim() })
}

const deleteCompany = async (id) => {
  const company = await Company.findByIdAndDelete(id)
  if (!company) throw { status: 404, message: 'Company not found' }
}

const getCompanyQuestions = async (id) => {
  const company = await Company.findById(id)
  if (!company) throw { status: 404, message: 'Company not found' }
  return { name: company.name, questions: company.questions }
}

const addQuestion = async (companyId, { question, answer }) => {
  if (!question) throw { status: 400, message: 'Question is required' }
  const company = await Company.findById(companyId)
  if (!company) throw { status: 404, message: 'Company not found' }
  company.questions.push({ question, answer: answer || '' })
  await company.save()
  return company
}

const updateQuestion = async (companyId, questionId, data) => {
  const company = await Company.findById(companyId)
  if (!company) throw { status: 404, message: 'Company not found' }
  const q = company.questions.id(questionId)
  if (!q) throw { status: 404, message: 'Question not found' }
  if (data.question) q.question = data.question
  if (data.answer !== undefined) q.answer = data.answer
  await company.save()
  return company
}

const deleteQuestion = async (companyId, questionId) => {
  const company = await Company.findById(companyId)
  if (!company) throw { status: 404, message: 'Company not found' }
  company.questions = company.questions.filter(q => q._id.toString() !== questionId)
  await company.save()
  return company
}

module.exports = {
  getAllCompaniesWithCount, createCompany, deleteCompany,
  getCompanyQuestions, addQuestion, updateQuestion, deleteQuestion
}
