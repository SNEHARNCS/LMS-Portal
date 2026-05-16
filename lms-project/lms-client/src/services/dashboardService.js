import api from './api'

export const getDashboardStats = async () => {
  const res = await api.get('/students/dashboard/stats')
  return res.data.data
}
