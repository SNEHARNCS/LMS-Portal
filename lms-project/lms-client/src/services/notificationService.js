import api from './api'

export const getNotifications = async () => {
  const res = await api.get('/notifications')
  return res.data.data
}

export const getUnreadCount = async () => {
  const res = await api.get('/notifications/unread-count')
  return res.data.data.count
}

export const markAsRead = async (id) => {
  const res = await api.put(`/notifications/${id}/read`)
  return res.data.data
}

export const markAllRead = async () => {
  await api.put('/notifications/mark-all-read')
}

export const deleteNotification = async (id) => {
  await api.delete(`/notifications/${id}`)
}

export const sendNotification = async (data) => {
  const res = await api.post('/notifications/send', data)
  return res.data.data
}
