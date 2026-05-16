const Attendance = require('./attendance.model')
const User = require('../auth/user.model')
const Enrollment = require('../students/enrollment.model')
const QRCode = require('qrcode')
const jwt = require('jsonwebtoken')
const ExcelJS = require('exceljs')

const getAttendanceByDate = async ({ date, courseId }) => {
  const targetDate = date || new Date().toISOString().split('T')[0]

  // get all active students
  const query = { role: 'STUDENT', status: 'ACTIVE' }
  const students = await User.find(query).select('-password')

  // get attendance records for that date
  const records = await Attendance.find({ date: targetDate })

  const result = students.map(student => {
    const record = records.find(r => r.student.toString() === student._id.toString())
    return {
      student: {
        _id: student._id,
        name: student.name,
        email: student.email,
        studentId: student.studentId,
      },
      present: record ? record.present : false,
      attendanceId: record?._id || null,
      date: targetDate
    }
  })

  return result
}

const markAttendance = async ({ studentId, date, present }) => {
  const targetDate = date || new Date().toISOString().split('T')[0]

  const existing = await Attendance.findOne({ student: studentId, date: targetDate })

  if (existing) {
    existing.present = present
    await existing.save()
    return existing
  }

  return Attendance.create({ student: studentId, date: targetDate, present })
}

const markBulkAttendance = async ({ records, date }) => {
  const targetDate = date || new Date().toISOString().split('T')[0]

  // process each record individually to avoid conflicts
  const results = await Promise.all(
    records.map(async ({ studentId, present }) => {
      return Attendance.findOneAndUpdate(
        { student: studentId, date: targetDate },
        { $set: { student: studentId, date: targetDate, present } },
        { upsert: true, new: true }
      )
    })
  )

  return {
    message: `Attendance saved for ${results.length} students`,
    date: targetDate,
    saved: results.length
  }
}

const getStudentAttendance = async (userId) => {
  const records = await Attendance.find({ student: userId }).sort({ date: -1 })
  const total = records.length
  const present = records.filter(r => r.present).length
  const absent = total - present
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0

  // get last 7 days — FIXED: no negative dates
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const weekDays = []

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' })
    const dayNum = d.getDate()

    // find attendance for this date
    const record = records.find(r => r.date === dateStr)

    weekDays.push({
      date: dateStr,
      day: dayName,
      dayNum,
      present: record ? record.present : null
    })
  }

  return { records, total, present, absent, percentage, weekDays }
}

const getAttendanceStats = async () => {
  const today = new Date().toISOString().split('T')[0]
  const totalStudents = await User.countDocuments({ role: 'STUDENT', status: 'ACTIVE' })
  const todayRecords = await Attendance.find({ date: today })
  const presentToday = todayRecords.filter(r => r.present).length
  const absentToday = todayRecords.filter(r => !r.present).length

  const allRecords = await Attendance.find()
  const totalPresent = allRecords.filter(r => r.present).length
  const attendanceRate = allRecords.length > 0
    ? Math.round((totalPresent / allRecords.length) * 100)
    : 0

  return { totalStudents, presentToday, absentToday, attendanceRate }
}

const generateQR = async (userId) => {
  const user = await User.findById(userId)
  if (!user) throw { status: 404, message: 'User not found' }

  const today = new Date().toISOString().split('T')[0]
  const payload = {
    studentId: user._id,
    studentCode: user.studentId,
    date: today,
    exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24) // 24hr expiry
  }

  const token = jwt.sign(payload, process.env.JWT_SECRET)
  const qrDataURL = await QRCode.toDataURL(token, {
    width: 300,
    margin: 2,
    color: { dark: '#000000', light: '#FFFFFF' }
  })

  return { qrCode: qrDataURL, studentId: user.studentId, date: today }
}

const scanQR = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const today = new Date().toISOString().split('T')[0]

    if (decoded.date !== today) {
      throw { status: 400, message: 'QR code is not valid for today' }
    }

    const student = await User.findById(decoded.studentId).select('-password')
    if (!student) throw { status: 404, message: 'Student not found' }

    const existing = await Attendance.findOne({ student: decoded.studentId, date: today })
    if (existing && existing.present) {
      return { message: 'Attendance already marked', student, alreadyMarked: true }
    }

    await Attendance.findOneAndUpdate(
      { student: decoded.studentId, date: today },
      { $set: { student: decoded.studentId, date: today, present: true } },
      { upsert: true, new: true }
    )

    return { message: `Attendance marked for ${student.name}`, student, alreadyMarked: false }
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      throw { status: 400, message: 'Invalid or expired QR code' }
    }
    throw err
  }
}

const exportAttendance = async ({ date, format }) => {
  const records = await getAttendanceByDate({ date })
  return records
}

module.exports = {
  getAttendanceByDate, markAttendance, markBulkAttendance,
  getStudentAttendance, getAttendanceStats,
  generateQR, scanQR, exportAttendance
}
