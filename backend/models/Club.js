const mongoose = require('mongoose');

const clubSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Club name is required'],
    unique: true,
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Club description is required'],
    trim: true,
  },
   convenor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  members: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  announcements: [
    {
      title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120,
      },
      message: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000,
      },
      createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model('Club', clubSchema);
