require('dotenv').config()
const mongoose = require('mongoose')
const User = require('../modules/auth/user.model')

const createAdmin = async () => {
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('Connected to MongoDB')

  // Remove all existing admins
  await User.deleteMany({ role: 'ADMIN' })
  console.log('Removed existing admins')

  // Create Sneha R as admin
  const admin = await User.create({
    name: 'Sneha R',
    email: 'sneha@gmail.com',
    password: 'me@123',
    role: 'ADMIN',
    status: 'ACTIVE'
  })

  console.log('✅ Admin created:', admin.name, '|', admin.email)
  console.log('Password: me@123')
  await mongoose.disconnect()
  process.exit(0)
}

createAdmin().catch(err => {
  console.error(err)
  process.exit(1)
})
