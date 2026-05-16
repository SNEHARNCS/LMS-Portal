import api from './api'

export const getStudents = async (params) => {
  const res = await api.get('/students', { params })
  return res.data.data
}

export const createStudent = async (data) => {
  const res = await api.post('/students', data)
  return res.data.data
}

export const updateStudent = async (id, data) => {
  const res = await api.put(`/students/${id}`, data)
  return res.data.data
}

export const deleteStudent = async (id) => {
  await api.delete(`/students/${id}`)
}

export const exportStudents = async (format) => {
  const res = await api.get('/students/export', {
    params: { format },
    responseType: 'blob'
  })
  const url = window.URL.createObjectURL(new Blob([res.data]))
  const a = document.createElement('a')
  a.href = url
  a.download = format === 'csv' ? 'students.csv' : 'students.xlsx'
  a.click()
  window.URL.revokeObjectURL(url)
}

export const getStudentDashboardStats = async () => {
  const res = await api.get('/students/student/dashboard/stats')
  return res.data.data
}