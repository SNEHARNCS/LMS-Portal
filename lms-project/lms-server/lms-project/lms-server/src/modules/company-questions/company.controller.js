const service = require('./company.service')
const path = require('path')

const getAllCompanies = async (req, res, next) => {
  try {
    const data = await service.getAllCompaniesWithCount(req.query.search)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const createCompany = async (req, res, next) => {
  try {
    const data = await service.createCompany(req.body.name)
    res.status(201).json({ success: true, data })
  } catch (err) { next(err) }
}

const deleteCompany = async (req, res, next) => {
  try {
    await service.deleteCompany(req.params.id)
    res.json({ success: true, message: 'Company deleted' })
  } catch (err) { next(err) }
}

const getCompanyQuestions = async (req, res, next) => {
  try {
    const data = await service.getCompanyQuestions(req.params.id)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const addQuestion = async (req, res, next) => {
  try {
    const data = await service.addQuestion(req.params.id, req.body)
    res.status(201).json({ success: true, data })
  } catch (err) { next(err) }
}

const updateQuestion = async (req, res, next) => {
  try {
    const data = await service.updateQuestion(req.params.id, req.params.qId, req.body)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const deleteQuestion = async (req, res, next) => {
  try {
    const data = await service.deleteQuestion(req.params.id, req.params.qId)
    res.json({ success: true, data })
  } catch (err) { next(err) }
}

const uploadQuestionsPDF = async (req, res, next) => {
  try {
    if (!req.file) throw { status: 400, message: 'No PDF file uploaded' }
    const pdfUrl = `/uploads/pdfs/${req.file.filename}`
    res.json({
      success: true,
      data: {
        message: 'PDF uploaded successfully',
        filename: req.file.originalname,
        url: pdfUrl,
        size: `${(req.file.size / 1024).toFixed(1)} KB`
      }
    })
  } catch (err) { next(err) }
}

module.exports = {
  getAllCompanies, createCompany, deleteCompany,
  getCompanyQuestions, addQuestion, updateQuestion,
  deleteQuestion, uploadQuestionsPDF
}
