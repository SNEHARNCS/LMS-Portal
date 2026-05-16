import api from './api'

export const getMyCourses = async () => {
  const res = await api.get('/courses')
  return res.data.data
}

export const getCourseDetails = async (id) => {
  const res = await api.get(`/courses/${id}`)
  return res.data.data
}
