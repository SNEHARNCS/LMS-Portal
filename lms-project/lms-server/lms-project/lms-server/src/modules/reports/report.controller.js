const service = require('./report.service')

const getOverviewReport = async (req, res, next) => {
  try {
    const data = await service.getOverviewReport()
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const getDashboardChartData = async (req, res, next) => {
  try {
    const data = await service.getDashboardChartData()
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const exportStudentsReport = async (req, res, next) => {
  try {
    const { format = 'xlsx' } = req.query
    const data = await service.exportStudentsReport()

    if (format === 'csv') {
      const csv = [
        'Name,Email,Student ID,Phone,Status,Courses Enrolled,Attendance Rate,Joined Date',
        ...data.map(r =>
          `${r.name},${r.email},${r.studentId},${r.phone},${r.status},${r.coursesEnrolled},${r.attendanceRate},${r.joinedDate}`
        )
      ].join('\n')
      res.setHeader('Content-Type', 'text/csv')
      res.setHeader('Content-Disposition', 'attachment; filename=students-report.csv')
      return res.send(csv)
    }

    await service.buildExcel(res, 'Students', [
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Student ID', key: 'studentId', width: 15 },
      { header: 'Phone', key: 'phone', width: 18 },
      { header: 'Status', key: 'status', width: 10 },
      { header: 'Courses Enrolled', key: 'coursesEnrolled', width: 18 },
      { header: 'Attendance Rate', key: 'attendanceRate', width: 16 },
      { header: 'Joined Date', key: 'joinedDate', width: 15 },
    ], data, 'students-report')
  } catch (err) { next(err) }
}

const exportAttendanceReport = async (req, res, next) => {
  try {
    const { format = 'xlsx' } = req.query
    const data = await service.exportAttendanceReport()

    if (format === 'csv') {
      const csv = [
        'Student Name,Student ID,Email,Date,Status',
        ...data.map(r => `${r.studentName},${r.studentId},${r.email},${r.date},${r.status}`)
      ].join('\n')
      res.setHeader('Content-Type', 'text/csv')
      res.setHeader('Content-Disposition', 'attachment; filename=attendance-report.csv')
      return res.send(csv)
    }

    await service.buildExcel(res, 'Attendance', [
      { header: 'Student Name', key: 'studentName', width: 25 },
      { header: 'Student ID', key: 'studentId', width: 15 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Status', key: 'status', width: 10 },
    ], data, 'attendance-report')
  } catch (err) { next(err) }
}

const exportAssessmentsReport = async (req, res, next) => {
  try {
    const { format = 'xlsx' } = req.query
    const data = await service.exportAssessmentsReport()

    if (format === 'csv') {
      const csv = [
        'Assessment,Course,Student Name,Student ID,Score,Total,Percentage,Attempted At',
        ...data.map(r =>
          `${r.assessment},${r.course},${r.studentName},${r.studentId},${r.score},${r.total},${r.percentage},${r.attemptedAt}`
        )
      ].join('\n')
      res.setHeader('Content-Type', 'text/csv')
      res.setHeader('Content-Disposition', 'attachment; filename=assessments-report.csv')
      return res.send(csv)
    }

    await service.buildExcel(res, 'Assessments', [
      { header: 'Assessment', key: 'assessment', width: 25 },
      { header: 'Course', key: 'course', width: 20 },
      { header: 'Student Name', key: 'studentName', width: 25 },
      { header: 'Student ID', key: 'studentId', width: 15 },
      { header: 'Score', key: 'score', width: 8 },
      { header: 'Total', key: 'total', width: 8 },
      { header: 'Percentage', key: 'percentage', width: 12 },
      { header: 'Attempted At', key: 'attemptedAt', width: 15 },
    ], data, 'assessments-report')
  } catch (err) { next(err) }
}

module.exports = {
  getOverviewReport, getDashboardChartData,
  exportStudentsReport, exportAttendanceReport, exportAssessmentsReport
}
