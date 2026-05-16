const express = require('express')
const router = express.Router()
const authenticate = require('../../middleware/authenticate')
const authorize = require('../../middleware/authorize')
const {
  getAttendanceByDate,
  markAttendance,
  markBulkAttendance,
  getStudentAttendance,
  getAttendanceStats,
  generateQR,
  scanQR,
  exportAttendance
} = require('./attendance.controller')

router.get('/', authenticate, authorize('ADMIN', 'TEACHER'), getAttendanceByDate)
router.get('/stats', authenticate, authorize('ADMIN', 'TEACHER'), getAttendanceStats)
router.get('/my-attendance', authenticate, authorize('STUDENT'), getStudentAttendance)
router.get('/generate-qr', authenticate, authorize('STUDENT'), generateQR)
router.get('/export', authenticate, authorize('ADMIN', 'TEACHER'), exportAttendance)
router.post('/mark', authenticate, authorize('ADMIN', 'TEACHER'), markAttendance)
router.post('/bulk-mark', authenticate, authorize('ADMIN', 'TEACHER'), markBulkAttendance)
router.post('/scan-qr', authenticate, authorize('ADMIN', 'TEACHER'), scanQR)

module.exports = router
