const service = require('./student.service')
const ExcelJS = require('exceljs')

const getAllStudents = async (req, res, next) => {
  try {
    const { search, page, limit } = req.query
    const data = await service.getAllStudents({ search, page: +page || 1, limit: +limit || 10 })
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const createStudent = async (req, res, next) => {
  try {
    const student = await service.createStudent(req.body)
    res.status(201).json({ success: true, data: student })
  } catch (err) { next(err) }
}

const updateStudent = async (req, res, next) => {
  try {
    const student = await service.updateStudent(req.params.id, req.body)
    res.json({ success: true, data: student })
  } catch (err) { next(err) }
}

const deleteStudent = async (req, res, next) => {
  try {
    await service.deleteStudent(req.params.id)
    res.json({ success: true, message: 'Student deleted' })
  } catch (err) { next(err) }
}

const getDashboardStats = async (req, res, next) => {
  try {
    const data = await service.getDashboardStats()
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const exportStudents = async (req, res, next) => {
  try {
    const { format } = req.query
    const students = await service.exportStudents()

    if (format === 'csv') {
      const csv = [
        'Name,Email,Student ID,Status,Courses Enrolled,Joined',
        ...students.map(s =>
          `${s.name},${s.email},${s.studentId},${s.status},${s.coursesEnrolled},${new Date(s.createdAt).toLocaleDateString()}`
        )
      ].join('\n')
      res.setHeader('Content-Type', 'text/csv')
      res.setHeader('Content-Disposition', 'attachment; filename=students.csv')
      return res.send(csv)
    }

    // Excel
    const workbook = new ExcelJS.Workbook()
    const sheet = workbook.addWorksheet('Students')
    sheet.columns = [
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Student ID', key: 'studentId', width: 15 },
      { header: 'Status', key: 'status', width: 10 },
      { header: 'Courses Enrolled', key: 'coursesEnrolled', width: 18 },
      { header: 'Joined', key: 'joined', width: 15 },
    ]
    sheet.getRow(1).font = { bold: true }
    students.forEach(s => sheet.addRow({
      name: s.name, email: s.email, studentId: s.studentId,
      status: s.status, coursesEnrolled: s.coursesEnrolled,
      joined: new Date(s.createdAt).toLocaleDateString()
    }))

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', 'attachment; filename=students.xlsx')
    await workbook.xlsx.write(res)
    res.end()
  } catch (err) { next(err) }
}

module.exports = { getAllStudents, createStudent, updateStudent, deleteStudent, getDashboardStats, exportStudents }