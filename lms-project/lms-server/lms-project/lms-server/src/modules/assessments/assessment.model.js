const mongoose = require('mongoose')

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  options: [{ type: String }],
  correctIndex: { type: Number, required: true },
})

const attemptSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  answers: [Number],
  score: Number,
  total: Number,
  attemptedAt: { type: Date, default: Date.now },
})

const assessmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  questions: [questionSchema],
  attempts: [attemptSchema],
}, { timestamps: true })

module.exports = mongoose.model('Assessment', assessmentSchema)
