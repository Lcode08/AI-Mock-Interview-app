const mongoose = require('mongoose');

// FAQ Schema
const faqSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  isEnabled: { type: Boolean, default: true }
});

// Lecture Schema
const lectureSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  videoUrl: { type: String, required: true },
  type: { type: String, enum: ['free', 'premium'], default: 'free' },
  duration: Number // In minutes
});

// Section Schema
const sectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  lectures: [lectureSchema]
});

// Course Schema
const courseSchema = new mongoose.Schema({
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  basicInfo: {
    title: { type: String, required: true },
    category: { type: String, required: true },
    level: { type: String, required: true },
    shortDescription: String,
    description: { type: String, required: true },
    learnings: [{ type: String }],
    requirements: [{ type: String }],
    featured: { type: Boolean, default: false }
  },
  media: {
    thumbnailUrl: String,
    videoUrl: String,
    videoSourceType: { 
      type: String, 
      enum: ['upload', 'youtube', 'vimeo', 'external'],
      default: 'upload'
    }
  },
  curriculum: [sectionSchema],
  additionalInfo: {
    faqs: [faqSchema],
    tags: [{ type: String }],
    messageToReviewer: String,
    contentRightsConfirmed: { type: Boolean, default: false }
  },
  pricing: {
    isFree: { type: Boolean, default: false },
    price: { type: Number, default: 0 },
    hasDiscount: { type: Boolean, default: false },
    discountPrice: Number,
    discountPercentage: {
      type: Number,
      default: 0,
      // Calculate discount percentage
      set: function(v) {
        if (this.price && this.discountPrice && this.price > 0) {
          return Math.round(((this.price - this.discountPrice) / this.price) * 100);
        }
        return 0;
      }
    },
    expiryType: { 
      type: String, 
      enum: ['lifetime', 'limited'], 
      default: 'lifetime' 
    },
    expiryMonths: { type: Number, min: 1, max: 36 }
  },
  status: { 
    type: String, 
    enum: ['draft', 'under_review', 'published'], 
    default: 'under_review' 
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true } 
});

// Auto-calculate total duration from curriculum
courseSchema.virtual('totalDuration').get(function() {
  return this.curriculum.reduce((total, section) => {
    return total + section.lectures.reduce((secTotal, lecture) => {
      return secTotal + (lecture.duration || 0);
    }, 0);
  }, 0);
});

module.exports = mongoose.model('Course', courseSchema);