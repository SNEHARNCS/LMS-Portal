const service = require('./assessment.service')

const getAllAssessments = async (req, res, next) => {
  try {
    // pass user for student-aware filtering; for admin/teacher pass query params
    const user = req.user
    const data = await service.getAllAssessments(user.role === 'STUDENT' ? user : req.query)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const getAssessmentById = async (req, res, next) => {
  try {
    const data = await service.getAssessmentById(req.params.id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const createAssessment = async (req, res, next) => {
  try {
    const data = await service.createAssessment(req.body)
    res.status(201).json({ success: true, data })
  } catch (err) { next(err) }
}

const updateAssessment = async (req, res, next) => {
  try {
    const data = await service.updateAssessment(req.params.id, req.body)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const deleteAssessment = async (req, res, next) => {
  try {
    await service.deleteAssessment(req.params.id)
    res.json({ success: true, message: 'Assessment deleted' })
  } catch (err) { next(err) }
}

const getMyAttempts = async (req, res, next) => {
  try {
    const data = await service.getMyAttempts(req.user._id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

module.exports = { getAllAssessments, getAssessmentById, createAssessment, updateAssessment, deleteAssessment, getMyAttempts }
