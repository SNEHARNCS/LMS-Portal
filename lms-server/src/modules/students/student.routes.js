const express = require('express')
const router = express.Router()
const authenticate = require('../../middleware/authenticate')
const authorize = require('../../middleware/authorize')
const {
  getAllStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getDashboardStats,
  exportStudents
} = require('./student.controller')

router.get('/dashboard/stats', authenticate, authorize('ADMIN', 'TEACHER'), getDashboardStats)
router.get('/', authenticate, authorize('ADMIN', 'TEACHER'), getAllStudents)
router.post('/', authenticate, authorize('ADMIN'), createStudent)
router.put('/:id', authenticate, authorize('ADMIN'), updateStudent)
router.delete('/:id', authenticate, authorize('ADMIN'), deleteStudent)
router.get('/export', authenticate, authorize('ADMIN'), exportStudents)

module.exports = router