const mongoose = require('mongoose');

const registrationRequestSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  rollNumber: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  year: { type: String, required: true },
  phone: { type: String, trim: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  rejectionReason: { type: String, default: '' },
  // Store plain password temporarily until approved (will be hashed on User creation)
  tempPassword: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('RegistrationRequest', registrationRequestSchema);
