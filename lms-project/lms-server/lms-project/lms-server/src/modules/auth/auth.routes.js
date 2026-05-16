const express = require('express')
const router = express.Router()
const { register, login, getMe, forgotPassword, verifyOTP, resetPassword } = require('./auth.controller')
const authenticate = require('../../middleware/authenticate')

router.post('/register', register)
router.post('/login', login)
router.get('/me', authenticate, getMe)

// ─── Password Reset Routes ────────────────────────────────────────────────────
router.post('/forgot-password', forgotPassword)
router.post('/verify-otp', verifyOTP)
router.post('/reset-password', resetPassword)

module.exports = router
