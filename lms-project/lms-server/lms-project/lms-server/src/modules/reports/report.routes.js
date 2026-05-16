const express = require('express')
const router = express.Router()
const authenticate = require('../../middleware/authenticate')
const authorize = require('../../middleware/authorize')
const {
  getOverviewReport,
  exportStudentsReport,
  exportAttendanceReport,
  exportAssessmentsReport,
  getDashboardChartData
} = require('./report.controller')

router.get('/overview', authenticate, authorize('ADMIN', 'TEACHER'), getOverviewReport)
router.get('/chart-data', authenticate, authorize('ADMIN', 'TEACHER'), getDashboardChartData)
router.get('/export/students', authenticate, authorize('ADMIN'), exportStudentsReport)
router.get('/export/attendance', authenticate, authorize('ADMIN'), exportAttendanceReport)
router.get('/export/assessments', authenticate, authorize('ADMIN'), exportAssessmentsReport)

module.exports = router
