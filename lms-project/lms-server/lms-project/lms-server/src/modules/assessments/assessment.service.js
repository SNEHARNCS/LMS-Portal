const Assessment = require('./assessment.model')
const Enrollment = require('../students/enrollment.model')
const Course = require('../courses/course.model')

const getAllAssessments = async (user) => {
  if (user && user.role === 'STUDENT') {
    // get ALL assessments — don't filter by enrollment since
    // admin assigns assessments to courses student may be enrolled in
    const enrollments = await Enrollment.find({ student: user._id }).select('course')
    const courseIds = enrollments.map(e => e.course.toString())

    // if no enrollments, return all assessments so student can still see them
    const query = courseIds.length > 0
      ? { course: { $in: courseIds } }
      : {}

    const assessments = await Assessment.find(query)
      .populate('course', 'title courseId')

    return assessments.map(a => ({
      _id: a._id,
      name: a.name,
      course: a.course,
      questionCount: a.questions.length,
      hasAttempted: a.attempts.some(
        att => att.student.toString() === user._id.toString()
      )
    }))
  }

  // Admin/Teacher — paginated list
  const { search, course, page = 1, limit = 10 } = user || {}
  const query = {}
  if (search) query.name = { $regex: search, $options: 'i' }
  if (course) query.course = course

  const skip = (page - 1) * limit
  const [assessments, total] = await Promise.all([
    Assessment.find(query).populate('course', 'title').skip(skip).limit(limit).sort({ createdAt: -1 }),
    Assessment.countDocuments(query),
  ])

  return {
    assessments,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

const getAssessmentById = async (id) => {
  const assessment = await Assessment.findById(id).populate('course', 'title')
  if (!assessment) throw { status: 404, message: 'Assessment not found' }
  return assessment
}

const createAssessment = async (data) => {
  if (!data.course) throw { status: 400, message: 'Course is required' }
  const course = await Course.findById(data.course)
  if (!course) throw { status: 404, message: 'Course not found' }
  if (!data.questions || !Array.isArray(data.questions) || !data.questions.length) {
    throw { status: 400, message: 'At least one question is required' }
  }

  return Assessment.create({
    name: data.name,
    course: data.course,
    questions: data.questions,
  })
}

const updateAssessment = async (id, data) => {
  const assessment = await Assessment.findById(id)
  if (!assessment) throw { status: 404, message: 'Assessment not found' }

  if (data.course) {
    const course = await Course.findById(data.course)
    if (!course) throw { status: 404, message: 'Course not found' }
  }

  return Assessment.findByIdAndUpdate(id, data, { new: true }).populate('course', 'title')
}

const deleteAssessment = async (id) => {
  const assessment = await Assessment.findById(id)
  if (!assessment) throw { status: 404, message: 'Assessment not found' }
  await Assessment.findByIdAndDelete(id)
}

const getMyAttempts = async (userId) => {
  const assessments = await Assessment.find({
    'attempts.student': userId
  }).populate('course', 'title courseId')

  const results = []
  assessments.forEach(a => {
    const attempt = a.attempts.find(att => att.student.toString() === userId.toString())
    if (attempt) {
      results.push({
        _id: a._id,
        name: a.name,
        course: a.course,
        score: attempt.score,
        total: attempt.total,
        percentage: attempt.total > 0 ? Math.round((attempt.score / attempt.total) * 100) : 0,
        attemptedAt: attempt.attemptedAt,
      })
    }
  })

  return results
}

module.exports = {
  getAllAssessments,
  getAssessmentById,
  createAssessment,
  updateAssessment,
  deleteAssessment,
  getMyAttempts,
}
