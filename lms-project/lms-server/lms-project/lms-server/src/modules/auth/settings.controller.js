const User = require('./user.model')
const Course = require('../courses/course.model')
const Enrollment = require('../students/enrollment.model')
const Attendance = require('../attendance/attendance.model')
const Assessment = require('../assessments/assessment.model')
const ProgrammingTask = require('../programming/programming.model')
const Company = require('../company-questions/company.model')
const bcrypt = require('bcryptjs')

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password -resetOTP -resetOTPExpiry')
    if (!user) throw { status: 404, message: 'User not found' }
    res.json({ success: true, data: user })
  } catch (err) { next(err) }
}

const getStudentProfile = async (req, res, next) => {
  try {
    const userId = req.user._id
    const user = await User.findById(userId).select('-password -resetOTP -resetOTPExpiry')
    if (!user) throw { status: 404, message: 'User not found' }

    const enrollments = await Enrollment.find({ student: userId })
      .populate('course', 'title category duration courseId')
    const enrolledCourses = enrollments.map(e => e.course).filter(Boolean)

    const allAttendance = await Attendance.find({ student: userId })
    const presentCount = allAttendance.filter(a => a.present).length
    const attendanceRate = allAttendance.length > 0
      ? Math.round((presentCount / allAttendance.length) * 100) : 0

    const courseIds = enrolledCourses.map(c => c._id)
    const assessments = await Assessment.find(
      courseIds.length > 0 ? { course: { $in: courseIds } } : {}
    )
    const availableAssessments = assessments.filter(
      a => !a.attempts.some(att => att.student.toString() === userId.toString())
    ).length

    const programmingTasks = await ProgrammingTask.countDocuments()
    const companies = await Company.find()
    const totalQuestions = companies.reduce((sum, c) => sum + c.questions.length, 0)

    res.json({
      success: true,
      data: {
        user,
        enrolledCourses,
        stats: {
          coursesEnrolled: enrolledCourses.length,
          currentCourse: enrolledCourses[0]?.title || null,
          attendanceRate,
          totalClasses: allAttendance.length,
          presentClasses: presentCount,
          availableAssessments,
          programmingTasks,
          companyQuestions: totalQuestions,
        }
      }
    })
  } catch (err) { next(err) }
}

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, bio } = req.body
    const updates = {}
    if (name) updates.name = name
    if (phone !== undefined) updates.phone = phone
    if (bio !== undefined) updates.bio = bio

    const user = await User.findByIdAndUpdate(
      req.user._id, updates, { new: true, runValidators: true }
    ).select('-password -resetOTP -resetOTPExpiry')
    if (!user) throw { status: 404, message: 'User not found' }
    res.json({ success: true, data: user })
  } catch (err) { next(err) }
}

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword)
      throw { status: 400, message: 'Both passwords are required' }
    if (newPassword.length < 6)
      throw { status: 400, message: 'New password must be at least 6 characters' }

    const user = await User.findById(req.user._id).select('+password')
    if (!user) throw { status: 404, message: 'User not found' }

    const valid = await user.comparePassword(currentPassword)
    if (!valid) throw { status: 400, message: 'Current password is incorrect' }

    user.password = newPassword
    await user.save()
    res.json({ success: true, message: 'Password changed successfully' })
  } catch (err) { next(err) }
}

const getAllTeachers = async (req, res, next) => {
  try {
    const teachers = await User.find({ role: 'TEACHER' }).select('-password')
    const withCourses = await Promise.all(
      teachers.map(async (t) => {
        const courses = await Course.find({ teacher: t._id }).select('title courseId')
        return { ...t.toObject(), courses }
      })
    )
    res.json({ success: true, data: withCourses })
  } catch (err) { next(err) }
}

const createTeacher = async (req, res, next) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password)
      throw { status: 400, message: 'Name, email, and password are required' }
    const existing = await User.findOne({ email })
    if (existing) throw { status: 400, message: 'Email already registered' }
    const teacher = await User.create({ name, email, password, role: 'TEACHER' })
    const { password: _, ...safeTeacher } = teacher.toObject()
    res.status(201).json({ success: true, data: safeTeacher })
  } catch (err) { next(err) }
}

const deleteTeacher = async (req, res, next) => {
  try {
    const teacher = await User.findById(req.params.id)
    if (!teacher || teacher.role !== 'TEACHER')
      throw { status: 404, message: 'Teacher not found' }
    await Course.updateMany({ teacher: req.params.id }, { teacher: null })
    await User.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'Teacher deleted' })
  } catch (err) { next(err) }
}

const assignCourseToTeacher = async (req, res, next) => {
  try {
    const { courseId } = req.body
    const course = await Course.findByIdAndUpdate(
      courseId, { teacher: req.params.id }, { new: true }
    ).populate('teacher', 'name email')
    if (!course) throw { status: 404, message: 'Course not found' }
    res.json({ success: true, data: course })
  } catch (err) { next(err) }
}

module.exports = {
  getProfile, getStudentProfile, updateProfile, changePassword,
  getAllTeachers, createTeacher, deleteTeacher, assignCourseToTeacher
}
