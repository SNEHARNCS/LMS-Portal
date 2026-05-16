const express = require('express')
const router = express.Router()
const authenticate = require('../../middleware/authenticate')
const authorize = require('../../middleware/authorize')
const {
  getProfile, updateProfile, changePassword,
  getAllTeachers, createTeacher, deleteTeacher,
  assignCourseToTeacher, getStudentProfile
} = require('./settings.controller')

// Shared routes (all roles)
router.get('/profile', authenticate, getProfile)
router.put('/profile', authenticate, updateProfile)
router.put('/change-password', authenticate, changePassword)

// Student-specific full profile
router.get('/student-profile', authenticate, authorize('STUDENT'), getStudentProfile)

// Admin only routes
router.get('/teachers', authenticate, authorize('ADMIN'), getAllTeachers)
router.post('/teachers', authenticate, authorize('ADMIN'), createTeacher)
router.delete('/teachers/:id', authenticate, authorize('ADMIN'), deleteTeacher)
router.post('/teachers/:id/assign-course', authenticate, authorize('ADMIN'), assignCourseToTeacher)

module.exports = router
