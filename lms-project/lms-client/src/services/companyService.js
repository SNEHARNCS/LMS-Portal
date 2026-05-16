import api from './api'

export const getCompanies = async (search) => {
  const res = await api.get('/companies', { params: { search } })
  return res.data.data
}

export const createCompany = async (name) => {
  const res = await api.post('/companies', { name })
  return res.data.data
}

export const deleteCompany = async (id) => {
  await api.delete(`/companies/${id}`)
}

export const getCompanyQuestions = async (id) => {
  const res = await api.get(`/companies/${id}/questions`)
  return res.data.data
}

export const addQuestion = async (id, data) => {
  const res = await api.post(`/companies/${id}/questions`, data)
  return res.data.data
}

export const updateQuestion = async (companyId, qId, data) => {
  const res = await api.put(`/companies/${companyId}/questions/${qId}`, data)
  return res.data.data
}

export const deleteQuestion = async (companyId, qId) => {
  const res = await api.delete(`/companies/${companyId}/questions/${qId}`)
  return res.data.data
}

export const uploadQuestionsPDF = async (companyId, file) => {
  const formData = new FormData()
  formData.append('pdf', file)
  const res = await api.post(`/companies/${companyId}/upload-pdf`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res.data.data
}
