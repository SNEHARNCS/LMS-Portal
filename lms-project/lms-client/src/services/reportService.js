import api from './api'

export const getOverviewReport = async () => {
  const res = await api.get('/reports/overview')
  return res.data.data
}

export const getChartData = async () => {
  const res = await api.get('/reports/chart-data')
  return res.data.data
}

export const exportReport = async (type, format) => {
  const res = await api.get(`/reports/export/${type}`, {
    params: { format },
    responseType: 'blob'
  })
  const url = window.URL.createObjectURL(new Blob([res.data]))
  const a = document.createElement('a')
  a.href = url
  a.download = `${type}-report.${format}`
  a.click()
  window.URL.revokeObjectURL(url)
}
