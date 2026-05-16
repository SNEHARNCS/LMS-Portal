const express = require('express')
const router = express.Router()
const authenticate = require('../../middleware/authenticate')
const authorize = require('../../middleware/authorize')
const {
  getAllAssessments,
  getAssessmentById,
  createAssessment,
  updateAssessment,
  deleteAssessment,
} = require('./assessment.controller')

router.get('/', authenticate, getAllAssessments)
router.get('/my-attempts', authenticate, require('./assessment.controller').getMyAttempts)
router.get('/:id', authenticate, getAssessmentById)
router.post('/', authenticate, authorize('ADMIN', 'TEACHER'), createAssessment)
router.put('/:id', authenticate, authorize('ADMIN', 'TEACHER'), updateAssessment)
router.delete('/:id', authenticate, authorize('ADMIN'), deleteAssessment)

module.exports = router
