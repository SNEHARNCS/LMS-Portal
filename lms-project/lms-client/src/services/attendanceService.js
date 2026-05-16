import api from './api'

export const getAttendanceByDate = async (date) => {
  const res = await api.get('/attendance', { params: { date } })
  return res.data.data
}

export const getAttendanceStats = async () => {
  const res = await api.get('/attendance/stats')
  return res.data.data
}

export const markAttendance = async (data) => {
  const res = await api.post('/attendance/mark', data)
  return res.data.data
}

export const markBulkAttendance = async (data) => {
  const res = await api.post('/attendance/bulk-mark', data)
  return res.data.data
}

export const getMyAttendance = async () => {
  const res = await api.get('/attendance/my-attendance')
  return res.data.data
}

export const generateQR = async () => {
  const res = await api.get('/attendance/generate-qr')
  return res.data.data
}

export const scanQR = async (token) => {
  const res = await api.post('/attendance/scan-qr', { token })
  return res.data.data
}

export const exportAttendance = async (date, format) => {
  const res = await api.get('/attendance/export', {
    params: { date, format },
    responseType: 'blob'
  })
  const url = window.URL.createObjectURL(new Blob([res.data]))
  const a = document.createElement('a')
  a.href = url
  a.download = format === 'csv' ? `attendance-${date}.csv` : `attendance-${date}.xlsx`
  a.click()
  window.URL.revokeObjectURL(url)
}
