const mongoose = require('mongoose')

const videoSchema = new mongoose.Schema({
  title: { type: String, required: true },
  source: { type: String, enum: ['youtube', 'google_drive'], required: true },
  url: { type: String, required: true },
  serialNumber: { type: Number, required: true },
}, { timestamps: true })

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  duration: { type: String, required: true },
  courseId: { type: Number, unique: true },
  status: { type: String, enum: ['ACTIVE', 'DRAFT', 'ARCHIVED'], default: 'ACTIVE' },
  description: { type: String, default: null },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  videos: [videoSchema],
}, { timestamps: true })

courseSchema.pre('save', async function (next) {
  if (this.isNew && !this.courseId) {
    const count = await mongoose.model('Course').countDocuments()
    this.courseId = 400 + count + 1
  }
  next()
})

module.exports = mongoose.model('Course', courseSchema)
