import api from './api'

export const getCourses = async (params) => {
  const res = await api.get('/courses', { params })
  return res.data.data
}

export const getCourseById = async (id) => {
  const res = await api.get(`/courses/${id}`)
  return res.data.data
}

export const createCourse = async (data) => {
  const res = await api.post('/courses', data)
  return res.data.data
}

export const updateCourse = async (id, data) => {
  const res = await api.put(`/courses/${id}`, data)
  return res.data.data
}

export const deleteCourse = async (id) => {
  await api.delete(`/courses/${id}`)
}

export const addVideo = async (courseId, data) => {
  const res = await api.post(`/courses/${courseId}/videos`, data)
  return res.data.data
}

export const deleteVideo = async (courseId, videoId) => {
  const res = await api.delete(`/courses/${courseId}/videos/${videoId}`)
  return res.data.data
}