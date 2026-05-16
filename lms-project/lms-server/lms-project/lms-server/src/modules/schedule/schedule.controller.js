const service = require('./schedule.service')

const getAllSchedules = async (req, res, next) => {
  try {
    const data = await service.getAllSchedules(req.query)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const getScheduleById = async (req, res, next) => {
  try {
    const data = await service.getScheduleById(req.params.id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const createSchedule = async (req, res, next) => {
  try {
    const data = await service.createSchedule(req.body)
    res.status(201).json({ success: true, data })
  } catch (err) { next(err) }
}

const updateSchedule = async (req, res, next) => {
  try {
    const data = await service.updateSchedule(req.params.id, req.body)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const deleteSchedule = async (req, res, next) => {
  try {
    await service.deleteSchedule(req.params.id)
    res.json({ success: true, message: 'Schedule item deleted' })
  } catch (err) { next(err) }
}

module.exports = { getAllSchedules, getScheduleById, createSchedule, updateSchedule, deleteSchedule }
