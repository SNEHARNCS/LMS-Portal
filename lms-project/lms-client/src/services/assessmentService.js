import api from './api'

export const getAssessments = async (params) => {
  const res = await api.get('/assessments', { params })
  return res.data.data
}

export const getAssessmentById = async (id) => {
  const res = await api.get(`/assessments/${id}`)
  return res.data.data
}

export const createAssessment = async (data) => {
  const res = await api.post('/assessments', data)
  return res.data.data
}

export const updateAssessment = async (id, data) => {
  const res = await api.put(`/assessments/${id}`, data)
  return res.data.data
}

export const deleteAssessment = async (id) => {
  await api.delete(`/assessments/${id}`)
}

export const getMyAttempts = async () => {
  try {
    const res = await api.get('/assessments/my-attempts')
    return res.data.data || []
  } catch {
    return []
  }
}
