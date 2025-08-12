const express = require('express');
const router = express.Router();
const multer = require('multer');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/authMiddleware');
const { uploadToS3 } = require('../services/s3Services');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        // Check file type for images
        const allowedTypes = /jpeg|jpg|png|gif/;
        const extname = allowedTypes.test(file.originalname.toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed (jpeg, jpg, png, gif)'));
        }
    }
});

// Get user profile
router.get('/', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch profile'
        });
    }
});

// Update user profile
router.put('/', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const updateData = req.body;

        // Remove sensitive fields that shouldn't be updated via this route
        delete updateData.password;
        delete updateData.email;
        delete updateData.role;
        delete updateData.googleId;
        delete updateData.authProvider;

        // Split fullName into firstName and lastName if provided
        if (updateData.fullName) {
            const nameParts = updateData.fullName.trim().split(' ');
            updateData.firstName = nameParts[0] || '';
            updateData.lastName = nameParts.slice(1).join(' ') || '';
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: user
        });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile',
            error: error.message
        });
    }
});

// Upload profile picture
router.post('/upload-picture', authMiddleware, upload.single('profilePicture'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        // Upload to S3
        const imageUrl = await uploadToS3(req.file, 'profile-pictures');

        // Update user profile with new image URL
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { profilePicture: imageUrl },
            { new: true }
        ).select('-password');

        res.json({
            success: true,
            message: 'Profile picture uploaded successfully',
            data: {
                profilePicture: imageUrl,
                user: user
            }
        });

    } catch (error) {
        console.error('Error uploading profile picture:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload profile picture',
            error: error.message
        });
    }
});

// Add education
router.post('/education', authMiddleware, async (req, res) => {
    try {
        const { degree, university, fromDate, toDate, description } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.education.push({
            degree,
            university,
            fromDate: fromDate ? new Date(fromDate) : null,
            toDate: toDate ? new Date(toDate) : null,
            description
        });

        await user.save();

        res.json({
            success: true,
            message: 'Education added successfully',
            data: user.education
        });
    } catch (error) {
        console.error('Error adding education:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add education',
            error: error.message
        });
    }
});

// Update education
router.put('/education/:educationId', authMiddleware, async (req, res) => {
    try {
        const { educationId } = req.params;
        const updateData = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const education = user.education.id(educationId);
        if (!education) {
            return res.status(404).json({
                success: false,
                message: 'Education record not found'
            });
        }

        Object.assign(education, updateData);
        await user.save();

        res.json({
            success: true,
            message: 'Education updated successfully',
            data: user.education
        });
    } catch (error) {
        console.error('Error updating education:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update education',
            error: error.message
        });
    }
});

// Delete education
router.delete('/education/:educationId', authMiddleware, async (req, res) => {
    try {
        const { educationId } = req.params;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.education.pull(educationId);
        await user.save();

        res.json({
            success: true,
            message: 'Education deleted successfully',
            data: user.education
        });
    } catch (error) {
        console.error('Error deleting education:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete education',
            error: error.message
        });
    }
});

// Add experience
router.post('/experience', authMiddleware, async (req, res) => {
    try {
        const { company, position, fromDate, toDate, description, isCurrentJob } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.experience.push({
            company,
            position,
            fromDate: fromDate ? new Date(fromDate) : null,
            toDate: toDate && !isCurrentJob ? new Date(toDate) : null,
            description,
            isCurrentJob: isCurrentJob || false
        });

        await user.save();

        res.json({
            success: true,
            message: 'Experience added successfully',
            data: user.experience
        });
    } catch (error) {
        console.error('Error adding experience:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add experience',
            error: error.message
        });
    }
});

// Update experience
router.put('/experience/:experienceId', authMiddleware, async (req, res) => {
    try {
        const { experienceId } = req.params;
        const updateData = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const experience = user.experience.id(experienceId);
        if (!experience) {
            return res.status(404).json({
                success: false,
                message: 'Experience record not found'
            });
        }

        Object.assign(experience, updateData);
        await user.save();

        res.json({
            success: true,
            message: 'Experience updated successfully',
            data: user.experience
        });
    } catch (error) {
        console.error('Error updating experience:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update experience',
            error: error.message
        });
    }
});

// Delete experience
router.delete('/experience/:experienceId', authMiddleware, async (req, res) => {
    try {
        const { experienceId } = req.params;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.experience.pull(experienceId);
        await user.save();

        res.json({
            success: true,
            message: 'Experience deleted successfully',
            data: user.experience
        });
    } catch (error) {
        console.error('Error deleting experience:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete experience',
            error: error.message
        });
    }
});

// Update social links
router.put('/social-links', authMiddleware, async (req, res) => {
    try {
        const socialLinks = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { socialLinks },
            { new: true }
        ).select('-password');

        res.json({
            success: true,
            message: 'Social links updated successfully',
            data: user.socialLinks
        });
    } catch (error) {
        console.error('Error updating social links:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update social links',
            error: error.message
        });
    }
});

module.exports = router;