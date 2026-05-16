const Schedule = require('./schedule.model')
const Course = require('../courses/course.model')

const getAllSchedules = async ({ search, page = 1, limit = 10 }) => {
  const query = {}
  if (search) query.title = { $regex: search, $options: 'i' }

  const skip = (page - 1) * limit
  const [schedules, total] = await Promise.all([
    Schedule.find(query).populate('course', 'title').skip(skip).limit(limit).sort({ startDate: -1 }),
    Schedule.countDocuments(query),
  ])

  return {
    schedules,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

const getScheduleById = async (id) => {
  const schedule = await Schedule.findById(id).populate('course', 'title')
  if (!schedule) throw { status: 404, message: 'Schedule item not found' }
  return schedule
}

const createSchedule = async (data) => {
  if (data.course) {
    const course = await Course.findById(data.course)
    if (!course) throw { status: 404, message: 'Course not found' }
  }

  return Schedule.create({
    title: data.title,
    type: data.type,
    startDate: data.startDate,
    endDate: data.endDate || null,
    isRecurring: data.isRecurring || false,
    course: data.course || null,
  })
}

const updateSchedule = async (id, data) => {
  const schedule = await Schedule.findById(id)
  if (!schedule) throw { status: 404, message: 'Schedule item not found' }

  if (data.course) {
    const course = await Course.findById(data.course)
    if (!course) throw { status: 404, message: 'Course not found' }
  }

  return Schedule.findByIdAndUpdate(id, data, { new: true }).populate('course', 'title')
}

const deleteSchedule = async (id) => {
  const schedule = await Schedule.findById(id)
  if (!schedule) throw { status: 404, message: 'Schedule item not found' }
  await Schedule.findByIdAndDelete(id)
}

module.exports = { getAllSchedules, getScheduleById, createSchedule, updateSchedule, deleteSchedule }
