const express = require('express')
const router = express.Router()
const authenticate = require('../../middleware/authenticate')
const authorize = require('../../middleware/authorize')
const {
  getAllSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
} = require('./schedule.controller')

router.get('/', authenticate, getAllSchedules)
router.get('/:id', authenticate, getScheduleById)
router.post('/', authenticate, authorize('ADMIN', 'TEACHER'), createSchedule)
router.put('/:id', authenticate, authorize('ADMIN', 'TEACHER'), updateSchedule)
router.delete('/:id', authenticate, authorize('ADMIN'), deleteSchedule)

module.exports = router
