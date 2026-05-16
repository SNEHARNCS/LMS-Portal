const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const User = require('./user.model')
const { sendOTPEmail, sendWelcomeEmail } = require('../../utils/mailer')

const generateToken = (user) => jwt.sign(
  { id: user._id, email: user.email, role: user.role, name: user.name },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN }
)

const generateStudentId = async () => {
  const count = await User.countDocuments({ role: 'STUDENT' })
  return `CI${new Date().getFullYear()}${String(count + 1).padStart(3, '0')}`
}

// ─── Register ────────────────────────────────────────────────────────────────
const register = async ({ name, email, password, role = 'STUDENT', phone }) => {
  const existing = await User.findOne({ email })
  if (existing) throw { status: 400, message: 'Email already registered. Please sign in.' }

  const userData = { name, email, password, role, phone }
  if (role === 'STUDENT') userData.studentId = await generateStudentId()

  const user = await User.create(userData)

  // send welcome email (non-blocking)
  sendWelcomeEmail(user).catch(() => {})

  const token = generateToken(user)
  return { user, token }
}

// ─── Login ───────────────────────────────────────────────────────────────────
const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password')
  if (!user) throw { status: 401, message: 'Invalid email or password' }

  const valid = await user.comparePassword(password)
  if (!valid) throw { status: 401, message: 'Invalid email or password' }

  if (user.status === 'INACTIVE') throw { status: 403, message: 'Account is inactive. Contact admin.' }

  const token = generateToken(user)
  user.password = undefined
  return { user, token }
}

// ─── Get Me ──────────────────────────────────────────────────────────────────
const getMe = async (userId) => {
  const user = await User.findById(userId)
  if (!user) throw { status: 404, message: 'User not found' }
  return user
}

// ─── Forgot Password — Send OTP ──────────────────────────────────────────────
const forgotPassword = async (email) => {
  const user = await User.findOne({ email })
  if (!user) throw { status: 404, message: 'No account found with this email' }

  // generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

  // store hashed OTP in user
  user.resetOTP = crypto.createHash('sha256').update(otp).digest('hex')
  user.resetOTPExpiry = otpExpiry
  await user.save({ validateBeforeSave: false })

  // send email
  await sendOTPEmail(user, otp)

  return { message: `OTP sent to ${email}` }
}

// ─── Verify OTP ──────────────────────────────────────────────────────────────
const verifyOTP = async (email, otp) => {
  const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex')

  const user = await User.findOne({
    email,
    resetOTP: hashedOTP,
    resetOTPExpiry: { $gt: Date.now() }
  })

  if (!user) throw { status: 400, message: 'Invalid or expired OTP' }

  // generate a temporary reset token
  const resetToken = jwt.sign(
    { id: user._id, purpose: 'password-reset' },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  )

  // clear OTP
  user.resetOTP = undefined
  user.resetOTPExpiry = undefined
  await user.save({ validateBeforeSave: false })

  return { resetToken, message: 'OTP verified successfully' }
}

// ─── Reset Password ───────────────────────────────────────────────────────────
const resetPassword = async (resetToken, newPassword) => {
  let decoded
  try {
    decoded = jwt.verify(resetToken, process.env.JWT_SECRET)
  } catch {
    throw { status: 400, message: 'Reset token is invalid or expired' }
  }

  if (decoded.purpose !== 'password-reset')
    throw { status: 400, message: 'Invalid reset token' }

  if (!newPassword || newPassword.length < 6)
    throw { status: 400, message: 'Password must be at least 6 characters' }

  const user = await User.findById(decoded.id)
  if (!user) throw { status: 404, message: 'User not found' }

  user.password = newPassword
  await user.save()

  return { message: 'Password reset successfully. You can now sign in.' }
}

module.exports = { register, login, getMe, forgotPassword, verifyOTP, resetPassword }
