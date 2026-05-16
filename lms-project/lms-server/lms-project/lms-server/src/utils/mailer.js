const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

const sendOTPEmail = async (user, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Cloud Institution — Password Reset OTP',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#f8fafc;border-radius:12px">
        <div style="text-align:center;margin-bottom:24px">
          <div style="width:56px;height:56px;background:#16a34a;border-radius:14px;display:inline-flex;align-items:center;justify-content:center">
            <span style="color:white;font-size:24px">🎓</span>
          </div>
          <h2 style="color:#1e293b;margin-top:12px">Cloud Institution</h2>
        </div>
        <div style="background:white;border-radius:10px;padding:24px;border:1px solid #e2e8f0">
          <p style="color:#475569;margin-bottom:16px">Hi <strong>${user.name}</strong>,</p>
          <p style="color:#475569;margin-bottom:20px">You requested to reset your password. Use the OTP below:</p>
          <div style="text-align:center;background:#f0fdf4;border:2px dashed #16a34a;border-radius:10px;padding:20px;margin:20px 0">
            <p style="color:#166534;font-size:36px;font-weight:900;letter-spacing:10px;margin:0">${otp}</p>
            <p style="color:#16a34a;font-size:13px;margin-top:8px">Valid for 10 minutes</p>
          </div>
          <p style="color:#94a3b8;font-size:12px">If you didn't request this, ignore this email. Your password won't change.</p>
        </div>
        <p style="color:#94a3b8;font-size:12px;text-align:center;margin-top:20px">Cloud Institution LMS Portal</p>
      </div>
    `
  }
  await transporter.sendMail(mailOptions)
}

const sendWelcomeEmail = async (user) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Welcome to Cloud Institution LMS!',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#f8fafc;border-radius:12px">
        <div style="background:white;border-radius:10px;padding:24px;border:1px solid #e2e8f0">
          <h2 style="color:#1e293b">Welcome, ${user.name}! 🎓</h2>
          <p style="color:#475569">Your Cloud Institution account has been created successfully.</p>
          <div style="background:#f0fdf4;border-radius:8px;padding:16px;margin:16px 0">
            <p style="color:#166534;margin:0"><strong>Email:</strong> ${user.email}</p>
            <p style="color:#166534;margin:4px 0 0"><strong>Role:</strong> ${user.role}</p>
            ${user.studentId ? `<p style="color:#166534;margin:4px 0 0"><strong>Student ID:</strong> ${user.studentId}</p>` : ''}
          </div>
          <p style="color:#475569">You can now log in at <a href="http://localhost:5173" style="color:#16a34a">Cloud Institution Portal</a></p>
        </div>
      </div>
    `
  }
  await transporter.sendMail(mailOptions)
}

module.exports = { sendOTPEmail, sendWelcomeEmail }