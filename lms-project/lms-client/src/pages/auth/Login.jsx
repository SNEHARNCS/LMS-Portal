import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { login, register } from '../../services/authService'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { GraduationCap, Eye, EyeOff, Loader2, ArrowLeft, Mail, KeyRound } from 'lucide-react'

// ─── Views ────────────────────────────────────────────────────────────────────
// 'login' | 'signup' | 'forgot' | 'otp' | 'reset'

const Login = () => {
  const [view, setView] = useState('login')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const { loginUser } = useAuth()
  const navigate = useNavigate()

  // Login form
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })

  // Signup form
  const [signupForm, setSignupForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', phone: ''
  })

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNew, setConfirmNew] = useState('')

  // ─── Login ──────────────────────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault()
    if (!loginForm.email || !loginForm.password) return toast.error('Please fill all fields')
    setLoading(true)
    try {
      const data = await login(loginForm.email, loginForm.password)
      loginUser(data.token, data.user)
      toast.success(`Welcome back, ${data.user.name}!`)
      if (data.user.role === 'ADMIN' || data.user.role === 'TEACHER')
        navigate('/admin/dashboard')
      else navigate('/student/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  // ─── Sign Up ────────────────────────────────────────────────────────────────
  const handleSignup = async (e) => {
    e.preventDefault()
    if (!signupForm.name || !signupForm.email || !signupForm.password)
      return toast.error('Name, email and password are required')
    if (signupForm.password !== signupForm.confirmPassword)
      return toast.error('Passwords do not match')
    if (signupForm.password.length < 6)
      return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      const data = await register({
        name: signupForm.name,
        email: signupForm.email,
        password: signupForm.password,
        phone: signupForm.phone,
        role: 'STUDENT'
      })
      loginUser(data.token, data.user)
      toast.success(`Welcome to Cloud Institution, ${data.user.name}!`)
      navigate('/student/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  // ─── Forgot Password ─────────────────────────────────────────────────────────
  const handleForgotPassword = async (e) => {
    e.preventDefault()
    if (!forgotEmail) return toast.error('Please enter your email')
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email: forgotEmail })
      toast.success('OTP sent to your email!')
      setView('otp')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    } finally { setLoading(false) }
  }

  // ─── Verify OTP ──────────────────────────────────────────────────────────────
  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    if (!otp || otp.length !== 6) return toast.error('Please enter the 6-digit OTP')
    setLoading(true)
    try {
      const res = await api.post('/auth/verify-otp', { email: forgotEmail, otp })
      setResetToken(res.data.data.resetToken)
      toast.success('OTP verified!')
      setView('reset')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP')
    } finally { setLoading(false) }
  }

  // ─── Reset Password ───────────────────────────────────────────────────────────
  const handleResetPassword = async (e) => {
    e.preventDefault()
    if (!newPassword || newPassword.length < 6)
      return toast.error('Password must be at least 6 characters')
    if (newPassword !== confirmNew) return toast.error('Passwords do not match')
    setLoading(true)
    try {
      await api.post('/auth/reset-password', { resetToken, newPassword })
      toast.success('Password reset successfully! Please sign in.')
      setView('login')
      setForgotEmail('')
      setOtp('')
      setResetToken('')
      setNewPassword('')
      setConfirmNew('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-2xl mb-4 shadow-lg">
            <GraduationCap className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-white">Cloud Institution</h1>
          <p className="text-slate-400 text-sm mt-1">LMS Portal — Sign in to continue</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">

          {/* ── LOGIN VIEW ─────────────────────────────────────────────────── */}
          {view === 'login' && (
            <>
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Welcome back</h2>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))}
                    className="input-field"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium text-gray-700">Password</label>
                    <button
                      type="button"
                      onClick={() => setView('forgot')}
                      className="text-xs text-green-600 hover:text-green-700 hover:underline"
                    >Forgot password?</button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={loginForm.password}
                      onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
                      className="input-field pr-10"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 mt-2">
                  {loading ? <><Loader2 size={16} className="animate-spin" />Signing in...</> : 'Sign In'}
                </button>
              </form>

              <div className="mt-5 text-center">
                <p className="text-sm text-gray-500">
                  Don't have an account?{' '}
                  <button onClick={() => setView('signup')} className="text-green-600 font-medium hover:underline">
                    Create account
                  </button>
                </p>
              </div>

              <div className="mt-5 p-4 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-xs font-medium text-slate-500 mb-2">Demo credentials</p>
                <p className="text-xs text-slate-600">Admin: sneha@gmail.com / me@123</p>
                <p className="text-xs text-slate-600">Student: student@lms.com / Student@123</p>
              </div>
            </>
          )}

          {/* ── SIGNUP VIEW ────────────────────────────────────────────────── */}
          {view === 'signup' && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <button onClick={() => setView('login')} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
                  <ArrowLeft size={18} />
                </button>
                <h2 className="text-xl font-semibold text-gray-800">Create Account</h2>
              </div>
              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input
                    value={signupForm.name}
                    onChange={e => setSignupForm(p => ({ ...p, name: e.target.value }))}
                    className="input-field"
                    placeholder="Your full name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    value={signupForm.email}
                    onChange={e => setSignupForm(p => ({ ...p, email: e.target.value }))}
                    className="input-field"
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone (Optional)</label>
                  <input
                    value={signupForm.phone}
                    onChange={e => setSignupForm(p => ({ ...p, phone: e.target.value }))}
                    className="input-field"
                    placeholder="+91 XXXXXXXXXX"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={signupForm.password}
                      onChange={e => setSignupForm(p => ({ ...p, password: e.target.value }))}
                      className="input-field pr-10"
                      placeholder="Min. 6 characters"
                      required
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
                  <input
                    type="password"
                    value={signupForm.confirmPassword}
                    onChange={e => setSignupForm(p => ({ ...p, confirmPassword: e.target.value }))}
                    className="input-field"
                    placeholder="Repeat your password"
                    required
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
                  {loading ? <><Loader2 size={16} className="animate-spin" />Creating account...</> : 'Create Account'}
                </button>
              </form>
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-500">
                  Already have an account?{' '}
                  <button onClick={() => setView('login')} className="text-green-600 font-medium hover:underline">Sign in</button>
                </p>
              </div>
            </>
          )}

          {/* ── FORGOT PASSWORD VIEW ────────────────────────────────────────── */}
          {view === 'forgot' && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <button onClick={() => setView('login')} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
                  <ArrowLeft size={18} />
                </button>
                <h2 className="text-xl font-semibold text-gray-800">Forgot Password</h2>
              </div>
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100 mb-5">
                <Mail size={20} className="text-blue-500 flex-shrink-0" />
                <p className="text-sm text-blue-700">Enter your registered email and we'll send you a 6-digit OTP to reset your password.</p>
              </div>
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                    className="input-field"
                    placeholder="your@email.com"
                    required
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
                  {loading ? <><Loader2 size={16} className="animate-spin" />Sending OTP...</> : 'Send OTP'}
                </button>
              </form>
            </>
          )}

          {/* ── OTP VIEW ───────────────────────────────────────────────────── */}
          {view === 'otp' && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <button onClick={() => setView('forgot')} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
                  <ArrowLeft size={18} />
                </button>
                <h2 className="text-xl font-semibold text-gray-800">Enter OTP</h2>
              </div>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <KeyRound size={28} className="text-green-600" />
                </div>
                <p className="text-sm text-gray-500">We sent a 6-digit OTP to</p>
                <p className="text-sm font-semibold text-gray-800">{forgotEmail}</p>
                <p className="text-xs text-gray-400 mt-1">Valid for 10 minutes</p>
              </div>
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">6-Digit OTP</label>
                  <input
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="input-field text-center text-2xl font-bold tracking-widest"
                    placeholder="000000"
                    maxLength={6}
                    required
                  />
                </div>
                <button type="submit" disabled={loading || otp.length !== 6} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
                  {loading ? <><Loader2 size={16} className="animate-spin" />Verifying...</> : 'Verify OTP'}
                </button>
              </form>
              <div className="mt-4 text-center">
                <button onClick={handleForgotPassword} className="text-sm text-green-600 hover:underline">
                  Resend OTP
                </button>
              </div>
            </>
          )}

          {/* ── RESET PASSWORD VIEW ─────────────────────────────────────────── */}
          {view === 'reset' && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Set New Password</h2>
              </div>
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-100 mb-5">
                <KeyRound size={20} className="text-green-600 flex-shrink-0" />
                <p className="text-sm text-green-700">OTP verified! Create your new password below.</p>
              </div>
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="input-field pr-10"
                      placeholder="Min. 6 characters"
                      required
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmNew}
                    onChange={e => setConfirmNew(e.target.value)}
                    className="input-field"
                    placeholder="Repeat new password"
                    required
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
                  {loading ? <><Loader2 size={16} className="animate-spin" />Resetting...</> : 'Reset Password'}
                </button>
              </form>
            </>
          )}

        </div>
      </div>
    </div>
  )
}

export default Login
