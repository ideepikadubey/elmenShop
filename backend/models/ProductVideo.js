const mongoose = require('mongoose');

const productVideoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Video title is required'],
    trim: true
  },
  subtitle: {
    type: String,
    trim: true,
    default: ''
  },
  badge: {
    type: String,
    trim: true,
    default: 'Featured'
  },
  videoUrl: {
    type: String,
    required: [true, 'Video file or URL is required'],
    trim: true
  },
  posterUrl: {
    type: String,
    trim: true,
    default: ''
  },
  displayOrder: {
    type: Number,
    default: 1
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

module.exports = mongoose.model('ProductVideo', productVideoSchema);
