const mongoose = require('mongoose')

const programmingTaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  language: { type: String, default: 'JavaScript' },
  difficulty: { type: String, enum: ['EASY', 'MEDIUM', 'HARD'], default: 'EASY' },
  dueDate: { type: Date, required: true },
  starterCode: { type: String, default: '' },
}, { timestamps: true })

module.exports = mongoose.model('ProgrammingTask', programmingTaskSchema)
