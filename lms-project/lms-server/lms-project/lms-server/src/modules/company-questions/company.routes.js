const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const authenticate = require('../../middleware/authenticate')
const authorize = require('../../middleware/authorize')
const {
  getAllCompanies, createCompany, deleteCompany,
  getCompanyQuestions, addQuestion, updateQuestion,
  deleteQuestion, uploadQuestionsPDF
} = require('./company.controller')

// PDF upload config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/pdfs'
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`)
  }
})

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true)
    else cb(new Error('Only PDF files are allowed'))
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
})

router.get('/', authenticate, getAllCompanies)
router.post('/', authenticate, authorize('ADMIN', 'TEACHER'), createCompany)
router.delete('/:id', authenticate, authorize('ADMIN'), deleteCompany)
router.get('/:id/questions', authenticate, getCompanyQuestions)
router.post('/:id/questions', authenticate, authorize('ADMIN', 'TEACHER'), addQuestion)
router.put('/:id/questions/:qId', authenticate, authorize('ADMIN', 'TEACHER'), updateQuestion)
router.delete('/:id/questions/:qId', authenticate, authorize('ADMIN', 'TEACHER'), deleteQuestion)
router.post('/:id/upload-pdf', authenticate, authorize('ADMIN', 'TEACHER'), upload.single('pdf'), uploadQuestionsPDF)

module.exports = router
