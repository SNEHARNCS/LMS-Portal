const User = require('../auth/user.model')
const Course = require('../courses/course.model')
const Enrollment = require('../students/enrollment.model')
const Attendance = require('../attendance/attendance.model')
const Assessment = require('../assessments/assessment.model')
const ExcelJS = require('exceljs')

const getOverviewReport = async () => {
  const [
    totalStudents, activeStudents, inactiveStudents,
    totalCourses, activeCourses,
    totalEnrollments, totalAttendance,
    totalAssessments
  ] = await Promise.all([
    User.countDocuments({ role: 'STUDENT' }),
    User.countDocuments({ role: 'STUDENT', status: 'ACTIVE' }),
    User.countDocuments({ role: 'STUDENT', status: 'INACTIVE' }),
    Course.countDocuments(),
    Course.countDocuments({ status: 'ACTIVE' }),
    Enrollment.countDocuments(),
    Attendance.countDocuments(),
    Assessment.countDocuments()
  ])

  const presentCount = await Attendance.countDocuments({ present: true })
  const attendanceRate = totalAttendance > 0
    ? Math.round((presentCount / totalAttendance) * 100) : 0

  const teachers = await User.countDocuments({ role: 'TEACHER' })

  return {
    students: { total: totalStudents, active: activeStudents, inactive: inactiveStudents },
    courses: { total: totalCourses, active: activeCourses },
    enrollments: totalEnrollments,
    attendance: { total: totalAttendance, present: presentCount, rate: attendanceRate },
    assessments: totalAssessments,
    teachers
  }
}

const getDashboardChartData = async () => {
  // enrollment by course
  const courses = await Course.find({ status: 'ACTIVE' }).select('title courseId')
  const enrollmentData = await Promise.all(
    courses.map(async (c) => ({
      name: c.title,
      students: await Enrollment.countDocuments({ course: c._id })
    }))
  )

  // attendance last 7 days
  const attendanceData = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const total = await Attendance.countDocuments({ date: dateStr })
    const present = await Attendance.countDocuments({ date: dateStr, present: true })
    attendanceData.push({
      date: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      present,
      absent: total - present
    })
  }

  // assessment scores distribution
  const assessments = await Assessment.find()
  const scoreRanges = { '0-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 }
  assessments.forEach(a => {
    a.attempts.forEach(att => {
      const pct = Math.round((att.score / att.total) * 100)
      if (pct <= 40) scoreRanges['0-40']++
      else if (pct <= 60) scoreRanges['41-60']++
      else if (pct <= 80) scoreRanges['61-80']++
      else scoreRanges['81-100']++
    })
  })

  return { enrollmentData, attendanceData, scoreRanges }
}

const exportStudentsReport = async (format) => {
  const students = await User.find({ role: 'STUDENT' }).select('-password').sort({ createdAt: -1 })
  const data = await Promise.all(
    students.map(async (s) => {
      const enrolled = await Enrollment.countDocuments({ student: s._id })
      const attendance = await Attendance.countDocuments({ student: s._id })
      const present = await Attendance.countDocuments({ student: s._id, present: true })
      return {
        name: s.name, email: s.email, studentId: s.studentId,
        phone: s.phone || 'N/A', status: s.status,
        coursesEnrolled: enrolled,
        attendanceRate: attendance > 0 ? `${Math.round((present / attendance) * 100)}%` : 'N/A',
        joinedDate: new Date(s.createdAt).toLocaleDateString()
      }
    })
  )
  return data
}

const exportAttendanceReport = async (format) => {
  const records = await Attendance.find()
    .populate('student', 'name email studentId')
    .sort({ date: -1 })
  return records.map(r => ({
    studentName: r.student?.name || 'N/A',
    studentId: r.student?.studentId || 'N/A',
    email: r.student?.email || 'N/A',
    date: r.date,
    status: r.present ? 'Present' : 'Absent'
  }))
}

const exportAssessmentsReport = async () => {
  const assessments = await Assessment.find()
    .populate('course', 'title')
  const rows = []
  for (const a of assessments) {
    for (const attempt of a.attempts) {
      const student = await User.findById(attempt.student).select('name email studentId')
      rows.push({
        assessment: a.name,
        course: a.course?.title || 'N/A',
        studentName: student?.name || 'N/A',
        studentId: student?.studentId || 'N/A',
        score: attempt.score,
        total: attempt.total,
        percentage: `${Math.round((attempt.score / attempt.total) * 100)}%`,
        attemptedAt: new Date(attempt.attemptedAt).toLocaleDateString()
      })
    }
  }
  return rows
}

const buildExcel = async (res, sheetName, columns, data, filename) => {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet(sheetName)
  sheet.columns = columns
  sheet.getRow(1).font = { bold: true }
  sheet.getRow(1).fill = {
    type: 'pattern', pattern: 'solid',
    fgColor: { argb: 'FF16a34a' }
  }
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
  data.forEach(row => sheet.addRow(row))
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.setHeader('Content-Disposition', `attachment; filename=${filename}.xlsx`)
  await workbook.xlsx.write(res)
  res.end()
}

module.exports = {
  getOverviewReport, getDashboardChartData,
  exportStudentsReport, exportAttendanceReport,
  exportAssessmentsReport, buildExcel
}
