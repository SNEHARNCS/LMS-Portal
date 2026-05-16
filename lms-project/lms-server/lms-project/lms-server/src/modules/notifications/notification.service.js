const Notification = require('./notification.model')
const User = require('../auth/user.model')

const getMyNotifications = async (userId) => {
  return Notification.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(50)
}

const getUnreadCount = async (userId) => {
  const count = await Notification.countDocuments({ user: userId, read: false })
  return { count }
}

const markAsRead = async (id, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, user: userId },
    { read: true },
    { new: true }
  )
  if (!notification) throw { status: 404, message: 'Notification not found' }
  return notification
}

const markAllRead = async (userId) => {
  await Notification.updateMany({ user: userId, read: false }, { read: true })
  return { message: 'All notifications marked as read' }
}

const deleteNotification = async (id, userId) => {
  const notification = await Notification.findOneAndDelete({ _id: id, user: userId })
  if (!notification) throw { status: 404, message: 'Notification not found' }
}

const sendNotification = async ({ title, message, userIds, sendToAll }) => {
  if (!title || !message) throw { status: 400, message: 'Title and message are required' }

  let targetUserIds = userIds || []
  if (sendToAll) {
    const students = await User.find({ role: 'STUDENT', status: 'ACTIVE' }).select('_id')
    targetUserIds = students.map(s => s._id)
  }

  if (targetUserIds.length === 0) throw { status: 400, message: 'No recipients specified' }

  const notifications = targetUserIds.map(userId => ({ user: userId, title, message }))
  await Notification.insertMany(notifications)

  return { message: `Notification sent to ${targetUserIds.length} users` }
}

const createSystemNotification = async (userId, title, message) => {
  return Notification.create({ user: userId, title, message })
}

module.exports = {
  getMyNotifications, getUnreadCount, markAsRead,
  markAllRead, deleteNotification, sendNotification, createSystemNotification
}
