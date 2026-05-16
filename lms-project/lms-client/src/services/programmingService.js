import api from './api'

export const getProgrammingTasks = async (params) => {
  const res = await api.get('/programming', { params })
  return res.data.data
}

export const getProgrammingTaskById = async (id) => {
  const res = await api.get(`/programming/${id}`)
  return res.data.data
}

export const createProgrammingTask = async (data) => {
  const res = await api.post('/programming', data)
  return res.data.data
}

export const updateProgrammingTask = async (id, data) => {
  const res = await api.put(`/programming/${id}`, data)
  return res.data.data
}

export const deleteProgrammingTask = async (id) => {
  await api.delete(`/programming/${id}`)
}
