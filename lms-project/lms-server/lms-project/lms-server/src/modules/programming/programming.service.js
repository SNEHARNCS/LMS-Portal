const ProgrammingTask = require('./programming.model')

const getAllProgrammingTasks = async ({ search, page = 1, limit = 10 }) => {
  const query = {}
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ]
  }

  const skip = (page - 1) * limit
  const [tasks, total] = await Promise.all([
    ProgrammingTask.find(query).skip(skip).limit(limit).sort({ dueDate: 1 }),
    ProgrammingTask.countDocuments(query),
  ])

  return {
    tasks,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

const getProgrammingTaskById = async (id) => {
  const task = await ProgrammingTask.findById(id)
  if (!task) throw { status: 404, message: 'Programming task not found' }
  return task
}

const createProgrammingTask = async (data) => {
  return ProgrammingTask.create({
    title: data.title,
    description: data.description,
    language: data.language || 'JavaScript',
    difficulty: data.difficulty || 'EASY',
    dueDate: data.dueDate,
    starterCode: data.starterCode || '',
  })
}

const updateProgrammingTask = async (id, data) => {
  const task = await ProgrammingTask.findById(id)
  if (!task) throw { status: 404, message: 'Programming task not found' }
  return ProgrammingTask.findByIdAndUpdate(id, data, { new: true })
}

const deleteProgrammingTask = async (id) => {
  const task = await ProgrammingTask.findById(id)
  if (!task) throw { status: 404, message: 'Programming task not found' }
  await ProgrammingTask.findByIdAndDelete(id)
}

module.exports = {
  getAllProgrammingTasks,
  getProgrammingTaskById,
  createProgrammingTask,
  updateProgrammingTask,
  deleteProgrammingTask,
}
