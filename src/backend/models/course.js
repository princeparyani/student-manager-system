import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Course name is required'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  duration: {
    type: Number,
    default: 0
  },
  fee: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

export default mongoose.model('Course', courseSchema);