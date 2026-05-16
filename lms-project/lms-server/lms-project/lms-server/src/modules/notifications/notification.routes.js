const express = require('express')
const router = express.Router()
const authenticate = require('../../middleware/authenticate')
const authorize = require('../../middleware/authorize')
const {
  getMyNotifications,
  markAsRead,
  markAllRead,
  deleteNotification,
  sendNotification,
  getUnreadCount
} = require('./notification.controller')

router.get('/', authenticate, getMyNotifications)
router.get('/unread-count', authenticate, getUnreadCount)
router.put('/:id/read', authenticate, markAsRead)
router.put('/mark-all-read', authenticate, markAllRead)
router.delete('/:id', authenticate, deleteNotification)
router.post('/send', authenticate, authorize('ADMIN', 'TEACHER'), sendNotification)

module.exports = router
