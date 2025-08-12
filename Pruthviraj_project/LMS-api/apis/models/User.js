const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Education Schema
const educationSchema = new mongoose.Schema({
    degree: String,
    university: String,
    fromDate: Date,
    toDate: Date,
    description: String
});

// Experience Schema
const experienceSchema = new mongoose.Schema({
    company: String,
    position: String,
    fromDate: Date,
    toDate: Date,
    description: String,
    isCurrentJob: { type: Boolean, default: false }
});

// Social Links Schema
const socialLinksSchema = new mongoose.Schema({
    facebook: String,
    twitter: String,
    linkedin: String,
    instagram: String,
    youtube: String,
    website: String
});

const userSchema = new mongoose.Schema({
    // Basic Information
    fullName: {
        type: String,
        required: true
    },
    firstName: String,
    lastName: String,
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['admin', 'instructor', 'student'],
        default: 'student',
        required: true
    },
    
    // Profile Information
    username: String,
    phoneNumber: String,
    dateOfBirth: Date,
    gender: {
        type: String,
        enum: ['male', 'female', 'other']
    },
    bio: String,
    profilePicture: String, // URL to profile picture
    
    // Address Information
    address: {
        street: String,
        city: String,
        state: String,
        country: String,
        zipCode: String
    },
    
    // Professional Information
    education: [educationSchema],
    experience: [experienceSchema],
    skills: [String],
    languages: [String],
    
    // Social Links
    socialLinks: socialLinksSchema,
    
    // Settings
    isProfilePublic: { type: Boolean, default: true },
    emailNotifications: { type: Boolean, default: true },
    smsNotifications: { type: Boolean, default: false },
    
    // OAuth Information
    googleId: {
        type: String,
        sparse: true
    },
    authProvider: {
        type: String,
        enum: ['local', 'google'],
        default: 'local'
    },
    
    // Status
    isActive: { type: Boolean, default: true },
    isEmailVerified: { type: Boolean, default: false },
    lastLoginAt: Date,
    
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});


userSchema.methods.comparePassword = async function (candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        console.error('Password comparison error:', error);
        return false; 
    }
};


module.exports = mongoose.model('User', userSchema);
