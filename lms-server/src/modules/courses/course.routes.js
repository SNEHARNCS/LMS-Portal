const express = require('express')
const router = express.Router()
const authenticate = require('../../middleware/authenticate')
const authorize = require('../../middleware/authorize')
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addVideo,
  deleteVideo,
  enrollStudent
} = require('./course.controller')

router.get('/', authenticate, getAllCourses)
router.get('/:id', authenticate, getCourseById)
router.post('/', authenticate, authorize('ADMIN', 'TEACHER'), createCourse)
router.put('/:id', authenticate, authorize('ADMIN', 'TEACHER'), updateCourse)
router.delete('/:id', authenticate, authorize('ADMIN'), deleteCourse)
router.post('/:id/videos', authenticate, authorize('ADMIN', 'TEACHER'), addVideo)
router.delete('/:id/videos/:videoId', authenticate, authorize('ADMIN', 'TEACHER'), deleteVideo)
router.post('/:id/enroll', authenticate, authorize('ADMIN'), enrollStudent)

module.exports = router