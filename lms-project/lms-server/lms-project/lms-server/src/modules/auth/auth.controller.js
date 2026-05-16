const authService = require('./auth.service')

const register = async (req, res, next) => {
  try {
    const data = await authService.register(req.body)
    res.status(201).json({ success: true, data })
  } catch (err) { next(err) }
}

const login = async (req, res, next) => {
  try {
    const data = await authService.login(req.body)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const getMe = async (req, res, next) => {
  try {
    const data = await authService.getMe(req.user._id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

// ─── Password Reset Controllers ───────────────────────────────────────────────
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body
    if (!email) throw { status: 400, message: 'Email is required' }

    const data = await authService.forgotPassword(email)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body
    if (!email || !otp) throw { status: 400, message: 'Email and OTP are required' }

    const data = await authService.verifyOTP(email, otp)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const resetPassword = async (req, res, next) => {
  try {
    const { resetToken, newPassword } = req.body
    if (!resetToken || !newPassword) throw { status: 400, message: 'Reset token and new password are required' }

    const data = await authService.resetPassword(resetToken, newPassword)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

module.exports = { register, login, getMe, forgotPassword, verifyOTP, resetPassword }
