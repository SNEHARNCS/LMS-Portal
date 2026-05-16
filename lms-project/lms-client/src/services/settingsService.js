import api from './api'

export const getProfile = async () => {
  const res = await api.get('/settings/profile')
  return res.data.data
}

export const updateProfile = async (data) => {
  const res = await api.put('/settings/profile', data)
  return res.data.data
}

export const changePassword = async (data) => {
  const res = await api.put('/settings/change-password', data)
  return res.data
}

export const getTeachers = async () => {
  const res = await api.get('/settings/teachers')
  return res.data.data
}

export const createTeacher = async (data) => {
  const res = await api.post('/settings/teachers', data)
  return res.data.data
}

export const deleteTeacher = async (id) => {
  await api.delete(`/settings/teachers/${id}`)
}

export const assignCourse = async (teacherId, courseId) => {
  const res = await api.post(`/settings/teachers/${teacherId}/assign-course`, { courseId })
  return res.data.data
}
