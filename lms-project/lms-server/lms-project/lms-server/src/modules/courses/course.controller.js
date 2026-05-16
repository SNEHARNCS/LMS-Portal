const service = require('./course.service')

const getAllCourses = async (req, res, next) => {
  try {
    const data = await service.getAllCourses(req.query)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const getCourseById = async (req, res, next) => {
  try {
    const data = await service.getCourseById(req.params.id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const createCourse = async (req, res, next) => {
  try {
    const data = await service.createCourse(req.body)
    res.status(201).json({ success: true, data })
  } catch (err) { next(err) }
}

const updateCourse = async (req, res, next) => {
  try {
    const data = await service.updateCourse(req.params.id, req.body)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const deleteCourse = async (req, res, next) => {
  try {
    await service.deleteCourse(req.params.id)
    res.json({ success: true, message: 'Course deleted' })
  } catch (err) { next(err) }
}

const addVideo = async (req, res, next) => {
  try {
    const data = await service.addVideo(req.params.id, req.body)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const deleteVideo = async (req, res, next) => {
  try {
    const data = await service.deleteVideo(req.params.id, req.params.videoId)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const enrollStudent = async (req, res, next) => {
  try {
    const data = await service.enrollStudent(req.params.id, req.body.studentId)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

module.exports = { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse, addVideo, deleteVideo, enrollStudent }