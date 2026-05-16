const service = require('./programming.service')

const getAllProgrammingTasks = async (req, res, next) => {
  try {
    const data = await service.getAllProgrammingTasks(req.query)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const getProgrammingTaskById = async (req, res, next) => {
  try {
    const data = await service.getProgrammingTaskById(req.params.id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const createProgrammingTask = async (req, res, next) => {
  try {
    const data = await service.createProgrammingTask(req.body)
    res.status(201).json({ success: true, data })
  } catch (err) { next(err) }
}

const updateProgrammingTask = async (req, res, next) => {
  try {
    const data = await service.updateProgrammingTask(req.params.id, req.body)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const deleteProgrammingTask = async (req, res, next) => {
  try {
    await service.deleteProgrammingTask(req.params.id)
    res.json({ success: true, message: 'Programming task deleted' })
  } catch (err) { next(err) }
}

module.exports = {
  getAllProgrammingTasks,
  getProgrammingTaskById,
  createProgrammingTask,
  updateProgrammingTask,
  deleteProgrammingTask,
}
