const mongoose = require('mongoose')

const scheduleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['course', 'holiday', 'event'], default: 'event' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, default: null },
  isRecurring: { type: Boolean, default: false },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
}, { timestamps: true })

module.exports = mongoose.model('Schedule', scheduleSchema)
