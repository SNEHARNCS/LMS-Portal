const express = require('express')
const router = express.Router()
const authenticate = require('../../middleware/authenticate')
const authorize = require('../../middleware/authorize')
const {
  getAllProgrammingTasks,
  getProgrammingTaskById,
  createProgrammingTask,
  updateProgrammingTask,
  deleteProgrammingTask,
} = require('./programming.controller')

router.get('/', authenticate, getAllProgrammingTasks)
router.get('/:id', authenticate, getProgrammingTaskById)
router.post('/', authenticate, authorize('ADMIN', 'TEACHER'), createProgrammingTask)
router.put('/:id', authenticate, authorize('ADMIN', 'TEACHER'), updateProgrammingTask)
router.delete('/:id', authenticate, authorize('ADMIN'), deleteProgrammingTask)

module.exports = router
