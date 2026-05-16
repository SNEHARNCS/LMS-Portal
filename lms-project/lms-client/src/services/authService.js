import api from './api'

export const login = async (email, password) => {
  const res = await api.post('/auth/login', { email, password })
  return res.data.data
}

export const register = async (data) => {
  const res = await api.post('/auth/register', data)
  return res.data.data
}

export const getMe = async () => {
  const res = await api.get('/auth/me')
  return res.data.data
}

export const forgotPassword = async (email) => {
  const res = await api.post('/auth/forgot-password', { email })
  return res.data.data
}

export const verifyOTP = async (email, otp) => {
  const res = await api.post('/auth/verify-otp', { email, otp })
  return res.data.data
}

export const resetPassword = async (resetToken, newPassword) => {
  const res = await api.post('/auth/reset-password', { resetToken, newPassword })
  return res.data.data
}
