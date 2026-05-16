const Course = require('./course.model')
const Enrollment = require('../students/enrollment.model')

const getAllCourses = async ({ search, status }) => {
  const query = {}
  if (search) query.title = { $regex: search, $options: 'i' }
  if (status) query.status = status
  const courses = await Course.find(query)
    .populate('teacher', 'name email')
    .sort({ createdAt: -1 })

  const withCount = await Promise.all(
    courses.map(async (c) => {
      const studentCount = await Enrollment.countDocuments({ course: c._id })
      return { ...c.toObject(), studentCount }
    })
  )
  return withCount
}

const getCourseById = async (id) => {
  const course = await Course.findById(id).populate('teacher', 'name email')
  if (!course) throw { status: 404, message: 'Course not found' }
  const studentCount = await Enrollment.countDocuments({ course: id })
  return { ...course.toObject(), studentCount }
}

const createCourse = async (data) => {
  const existing = await Course.findOne({ title: data.title })
  if (existing) throw { status: 400, message: 'Course with this title already exists' }
  return Course.create(data)
}

const updateCourse = async (id, data) => {
  const course = await Course.findByIdAndUpdate(id, data, { new: true })
  if (!course) throw { status: 404, message: 'Course not found' }
  return course
}

const deleteCourse = async (id) => {
  const course = await Course.findByIdAndDelete(id)
  if (!course) throw { status: 404, message: 'Course not found' }
  await Enrollment.deleteMany({ course: id })
}

const addVideo = async (courseId, videoData) => {
  const course = await Course.findById(courseId)
  if (!course) throw { status: 404, message: 'Course not found' }
  const serialNumber = course.videos.length + 1
  course.videos.push({ ...videoData, serialNumber })
  await course.save()
  return course
}

const deleteVideo = async (courseId, videoId) => {
  const course = await Course.findById(courseId)
  if (!course) throw { status: 404, message: 'Course not found' }
  course.videos = course.videos.filter(v => v._id.toString() !== videoId)
  // re-number
  course.videos = course.videos.map((v, i) => ({ ...v.toObject(), serialNumber: i + 1 }))
  await course.save()
  return course
}

const enrollStudent = async (courseId, studentId) => {
  const existing = await Enrollment.findOne({ student: studentId, course: courseId })
  if (existing) throw { status: 400, message: 'Student already enrolled' }
  return Enrollment.create({ student: studentId, course: courseId })
}

module.exports = { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse, addVideo, deleteVideo, enrollStudent }