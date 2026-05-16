const User = require('../auth/user.model')
const Enrollment = require('./enrollment.model')
const Course = require('../courses/course.model')
const Attendance = require('../attendance/attendance.model')
const bcrypt = require('bcryptjs')

const generateStudentId = async () => {
  const count = await User.countDocuments({ role: 'STUDENT' })
  return `CI${new Date().getFullYear()}${String(count + 1).padStart(3, '0')}`
}

const getAllStudents = async ({ search, page = 1, limit = 10 }) => {
  const query = { role: 'STUDENT' }
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { studentId: { $regex: search, $options: 'i' } },
    ]
  }
  const skip = (page - 1) * limit
  const [students, total] = await Promise.all([
    User.find(query).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(query)
  ])

  // attach enrollment count
  const studentsWithCount = await Promise.all(
    students.map(async (s) => {
      const enrollmentCount = await Enrollment.countDocuments({ student: s._id })
      return { ...s.toObject(), coursesEnrolled: enrollmentCount }
    })
  )

  return { students: studentsWithCount, total, page, limit, totalPages: Math.ceil(total / limit) }
}

const createStudent = async (data) => {
  const existing = await User.findOne({ email: data.email })
  if (existing) throw { status: 400, message: 'Email already registered' }

  const studentId = data.useCustomId && data.customId
    ? data.customId
    : await generateStudentId()

  // check custom ID uniqueness
  if (data.useCustomId && data.customId) {
    const idExists = await User.findOne({ studentId: data.customId })
    if (idExists) throw { status: 400, message: 'Custom Student ID already exists' }
    if (data.customId.length < 3) throw { status: 400, message: 'Custom ID must be at least 3 characters' }
  }

  const student = await User.create({
    name: data.name,
    email: data.email,
    password: data.password,
    phone: data.phone || null,
    role: 'STUDENT',
    status: data.status || 'ACTIVE',
    studentId,
    courseMode: data.courseMode || 'ONLINE',
  })

  // enroll in selected courses
  if (data.courses && data.courses.length > 0) {
    const enrollments = data.courses.map(courseId => ({
      student: student._id,
      course: courseId
    }))
    await Enrollment.insertMany(enrollments, { ordered: false })
  }

  return student
}

const updateStudent = async (id, data) => {
  const student = await User.findById(id)
  if (!student || student.role !== 'STUDENT') throw { status: 404, message: 'Student not found' }

  if (data.password) data.password = await bcrypt.hash(data.password, 12)
  else delete data.password

  return User.findByIdAndUpdate(id, data, { new: true }).select('-password')
}

const deleteStudent = async (id) => {
  const student = await User.findById(id)
  if (!student || student.role !== 'STUDENT') throw { status: 404, message: 'Student not found' }
  await Enrollment.deleteMany({ student: id })
  await User.findByIdAndDelete(id)
}

const getDashboardStats = async () => {
  const Course = require('../courses/course.model')
  const Assessment = require('../assessments/assessment.model')

  const totalStudents = await User.countDocuments({ role: 'STUDENT', status: 'ACTIVE' })
  const activeCourses = await Course.countDocuments({ status: 'ACTIVE' })

  const allAttendance = await Attendance.find()
  const presentCount = allAttendance.filter(a => a.present).length
  const attendanceRate = allAttendance.length > 0
    ? Math.round((presentCount / allAttendance.length) * 100)
    : 0

  return { totalStudents, activeCourses, attendanceRate, completionRate: 78 }
}

const exportStudents = async () => {
  const students = await User.find({ role: 'STUDENT' }).select('-password')
  const withEnrollments = await Promise.all(
    students.map(async (s) => {
      const count = await Enrollment.countDocuments({ student: s._id })
      return { ...s.toObject(), coursesEnrolled: count }
    })
  )
  return withEnrollments
}

module.exports = { getAllStudents, createStudent, updateStudent, deleteStudent, getDashboardStats, exportStudents }