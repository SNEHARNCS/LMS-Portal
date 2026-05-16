const service = require('./notification.service')

const getMyNotifications = async (req, res, next) => {
  try {
    const data = await service.getMyNotifications(req.user._id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const getUnreadCount = async (req, res, next) => {
  try {
    const data = await service.getUnreadCount(req.user._id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const markAsRead = async (req, res, next) => {
  try {
    const data = await service.markAsRead(req.params.id, req.user._id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const markAllRead = async (req, res, next) => {
  try {
    const data = await service.markAllRead(req.user._id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const deleteNotification = async (req, res, next) => {
  try {
    await service.deleteNotification(req.params.id, req.user._id)
    res.json({ success: true, message: 'Deleted' })
  } catch (err) { next(err) }
}

const sendNotification = async (req, res, next) => {
  try {
    const data = await service.sendNotification(req.body)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

module.exports = {
  getMyNotifications, getUnreadCount, markAsRead,
  markAllRead, deleteNotification, sendNotification
}
