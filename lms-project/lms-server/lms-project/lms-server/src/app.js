require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const errorHandler = require('./middleware/errorHandler')

const app = express()

app.use(helmet({ crossOriginEmbedderPolicy: false, contentSecurityPolicy: false }))
app.use(cors({
  origin: [process.env.CLIENT_URL, 'http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(morgan('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static('uploads'))

app.use('/api/auth', require('./modules/auth/auth.routes'))
app.use('/api/settings', require('./modules/auth/settings.routes'))
app.use('/api/students', require('./modules/students/student.routes'))
app.use('/api/courses', require('./modules/courses/course.routes'))
app.use('/api/assessments', require('./modules/assessments/assessment.routes'))
app.use('/api/schedule', require('./modules/schedule/schedule.routes'))
app.use('/api/programming', require('./modules/programming/programming.routes'))
app.use('/api/attendance', require('./modules/attendance/attendance.routes'))
app.use('/api/companies', require('./modules/company-questions/company.routes'))
app.use('/api/notifications', require('./modules/notifications/notification.routes'))
app.use('/api/reports', require('./modules/reports/report.routes'))

app.get('/api/health', async (req, res) => {
  const mongoose = require('mongoose')
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  res.json({ status: 'ok', message: 'LMS API fully operational', database: dbStatus })
})

app.use(errorHandler)
module.exports = app
