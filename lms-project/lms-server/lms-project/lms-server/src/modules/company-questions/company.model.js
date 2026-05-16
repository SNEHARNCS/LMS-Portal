const mongoose = require('mongoose')

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, default: '' },
}, { timestamps: true })

const companySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  questions: [questionSchema],
}, { timestamps: true })

module.exports = mongoose.model('Company', companySchema)
