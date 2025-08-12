const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    enrollmentDate: {
        type: Date,
        default: Date.now
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    completedLectures: [{
        lectureId: String,
        completedAt: {
            type: Date,
            default: Date.now
        }
    }],
    status: {
        type: String,
        enum: ['active', 'completed', 'dropped'],
        default: 'active'
    },
    lastAccessedAt: {
        type: Date,
        default: Date.now
    },
    certificateIssued: {
        type: Boolean,
        default: false
    },
    certificateIssuedAt: Date,
    rating: {
        type: Number,
        min: 1,
        max: 5
    },
    review: String,
    reviewDate: Date
}, {
    timestamps: true
});

// Compound index to ensure one enrollment per student per course
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ course: 1 });
enrollmentSchema.index({ student: 1 });
enrollmentSchema.index({ enrollmentDate: -1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);