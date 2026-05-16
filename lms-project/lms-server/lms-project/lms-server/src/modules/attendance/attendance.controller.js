const service = require('./attendance.service')
const ExcelJS = require('exceljs')

const getAttendanceByDate = async (req, res, next) => {
  try {
    const data = await service.getAttendanceByDate(req.query)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const markAttendance = async (req, res, next) => {
  try {
    const data = await service.markAttendance(req.body)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const markBulkAttendance = async (req, res, next) => {
  try {
    const data = await service.markBulkAttendance(req.body)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const getStudentAttendance = async (req, res, next) => {
  try {
    const data = await service.getStudentAttendance(req.user._id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const getAttendanceStats = async (req, res, next) => {
  try {
    const data = await service.getAttendanceStats()
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const generateQR = async (req, res, next) => {
  try {
    const data = await service.generateQR(req.user._id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const scanQR = async (req, res, next) => {
  try {
    const data = await service.scanQR(req.body.token)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const exportAttendance = async (req, res, next) => {
  try {
    const records = await service.exportAttendance(req.query)
    const { format = 'xlsx', date } = req.query

    if (format === 'csv') {
      const csv = [
        'Name,Student ID,Email,Status,Date',
        ...records.map(r =>
          `${r.student.name},${r.student.studentId},${r.student.email},${r.present ? 'Present' : 'Absent'},${r.date}`
        )
      ].join('\n')
      res.setHeader('Content-Type', 'text/csv')
      res.setHeader('Content-Disposition', `attachment; filename=attendance-${date || 'today'}.csv`)
      return res.send(csv)
    }

    const workbook = new ExcelJS.Workbook()
    const sheet = workbook.addWorksheet('Attendance')
    sheet.columns = [
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Student ID', key: 'studentId', width: 15 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Status', key: 'status', width: 10 },
      { header: 'Date', key: 'date', width: 15 },
    ]
    sheet.getRow(1).font = { bold: true }
    records.forEach(r => sheet.addRow({
      name: r.student.name,
      studentId: r.student.studentId,
      email: r.student.email,
      status: r.present ? 'Present' : 'Absent',
      date: r.date
    }))
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', `attachment; filename=attendance-${date || 'today'}.xlsx`)
    await workbook.xlsx.write(res)
    res.end()
  } catch (err) { next(err) }
}

module.exports = {
  getAttendanceByDate, markAttendance, markBulkAttendance,
  getStudentAttendance, getAttendanceStats,
  generateQR, scanQR, exportAttendance
}
