const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/authMiddleware');

// Middleware to ensure user is student
const isStudent = (req, res, next) => {
    if (req.user.role !== 'student') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Student role required.'
        });
    }
    next();
};

// Get student dashboard stats
router.get('/dashboard-stats', authMiddleware, isStudent, async (req, res) => {
    try {
        const studentId = req.user.id;

        // Get student's enrollments
        const enrollments = await Enrollment.find({ student: studentId })
            .populate('course', 'basicInfo.title pricing.price');

        // Calculate stats
        const totalCourses = enrollments.length;
        const activeCourses = enrollments.filter(e => e.status === 'active').length;
        const completedCourses = enrollments.filter(e => e.status === 'completed').length;
        const averageProgress = enrollments.length > 0 
            ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
            : 0;

        // Recent activity (last 5 enrollments)
        const recentActivity = enrollments
            .sort((a, b) => new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt))
            .slice(0, 5)
            .map(enrollment => ({
                courseTitle: enrollment.course.basicInfo.title,
                progress: enrollment.progress,
                lastAccessed: enrollment.lastAccessedAt,
                status: enrollment.status
            }));

        res.json({
            success: true,
            data: {
                stats: {
                    totalCourses,
                    activeCourses,
                    completedCourses,
                    averageProgress
                },
                recentActivity
            }
        });
    } catch (error) {
        console.error('Error fetching student dashboard stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard statistics'
        });
    }
});

// Get available courses for enrollment
router.get('/available-courses', authMiddleware, isStudent, async (req, res) => {
    try {
        const studentId = req.user.id;
        const { page = 1, limit = 10, category, level, search } = req.query;

        // Get courses student is already enrolled in
        const enrolledCourses = await Enrollment.find({ student: studentId }).select('course');
        const enrolledCourseIds = enrolledCourses.map(e => e.course);

        // Build query for available courses
        let query = { 
            status: 'published',
            _id: { $nin: enrolledCourseIds }
        };

        if (category) {
            query['basicInfo.category'] = category;
        }

        if (level) {
            query['basicInfo.level'] = level;
        }

        if (search) {
            query.$or = [
                { 'basicInfo.title': { $regex: search, $options: 'i' } },
                { 'basicInfo.description': { $regex: search, $options: 'i' } }
            ];
        }

        const courses = await Course.find(query)
            .populate('instructor', 'fullName')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Course.countDocuments(query);

        // Add enrollment count to each course
        const coursesWithStats = await Promise.all(courses.map(async (course) => {
            const enrollmentCount = await Enrollment.countDocuments({ course: course._id });
            return {
                ...course.toObject(),
                enrollmentCount,
                instructorName: course.instructor.fullName
            };
        }));

        res.json({
            success: true,
            data: {
                courses: coursesWithStats,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Error fetching available courses:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch available courses'
        });
    }
});

// Get student's enrolled courses
router.get('/enrolled-courses', authMiddleware, isStudent, async (req, res) => {
    try {
        const studentId = req.user.id;
        const { page = 1, limit = 10, status } = req.query;

        let query = { student: studentId };
        if (status) {
            query.status = status;
        }

        const enrollments = await Enrollment.find(query)
            .populate('course', 'basicInfo.title basicInfo.description basicInfo.category pricing.price media.thumbnailUrl')
            .populate({
                path: 'course',
                populate: {
                    path: 'instructor',
                    select: 'fullName'
                }
            })
            .sort({ enrollmentDate: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Enrollment.countDocuments(query);

        const coursesData = enrollments.map(enrollment => ({
            enrollmentId: enrollment._id,
            courseId: enrollment.course._id,
            title: enrollment.course.basicInfo.title,
            description: enrollment.course.basicInfo.description,
            category: enrollment.course.basicInfo.category,
            instructorName: enrollment.course.instructor.fullName,
            thumbnail: enrollment.course.media.thumbnailUrl,
            price: enrollment.course.pricing.price,
            enrollmentDate: enrollment.enrollmentDate,
            progress: enrollment.progress,
            status: enrollment.status,
            lastAccessed: enrollment.lastAccessedAt,
            completedLectures: enrollment.completedLectures.length
        }));

        res.json({
            success: true,
            data: {
                courses: coursesData,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Error fetching enrolled courses:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch enrolled courses'
        });
    }
});

// Enroll in a course
router.post('/enroll/:courseId', authMiddleware, isStudent, async (req, res) => {
    try {
        const studentId = req.user.id;
        const { courseId } = req.params;

        // Check if course exists and is published
        const course = await Course.findOne({ _id: courseId, status: 'published' });
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found or not available for enrollment'
            });
        }

        // Check if student is already enrolled
        const existingEnrollment = await Enrollment.findOne({ 
            student: studentId, 
            course: courseId 
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: 'You are already enrolled in this course'
            });
        }

        // Create enrollment
        const enrollment = new Enrollment({
            student: studentId,
            course: courseId
        });

        await enrollment.save();

        // Update course enrollment count (if you want to cache it)
        await Course.findByIdAndUpdate(courseId, {
            $inc: { enrollmentCount: 1 }
        });

        res.status(201).json({
            success: true,
            message: 'Successfully enrolled in the course',
            data: enrollment
        });
    } catch (error) {
        console.error('Error enrolling in course:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to enroll in course'
        });
    }
});

// Update course progress
router.put('/progress/:enrollmentId', authMiddleware, isStudent, async (req, res) => {
    try {
        const studentId = req.user.id;
        const { enrollmentId } = req.params;
        const { lectureId, progress } = req.body;

        const enrollment = await Enrollment.findOne({ 
            _id: enrollmentId, 
            student: studentId 
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        // Update progress
        if (progress !== undefined) {
            enrollment.progress = Math.min(100, Math.max(0, progress));
        }

        // Mark lecture as completed if provided
        if (lectureId) {
            const existingLecture = enrollment.completedLectures.find(
                l => l.lectureId === lectureId
            );
            
            if (!existingLecture) {
                enrollment.completedLectures.push({
                    lectureId,
                    completedAt: new Date()
                });
            }
        }

        // Update last accessed time
        enrollment.lastAccessedAt = new Date();

        // Mark as completed if progress is 100%
        if (enrollment.progress >= 100) {
            enrollment.status = 'completed';
        }

        await enrollment.save();

        res.json({
            success: true,
            message: 'Progress updated successfully',
            data: {
                progress: enrollment.progress,
                status: enrollment.status,
                completedLectures: enrollment.completedLectures.length
            }
        });
    } catch (error) {
        console.error('Error updating progress:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update progress'
        });
    }
});

// Get course details with enrollment info
router.get('/course/:courseId', authMiddleware, isStudent, async (req, res) => {
    try {
        const studentId = req.user.id;
        const { courseId } = req.params;

        const course = await Course.findById(courseId)
            .populate('instructor', 'fullName email');

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Get enrollment info if student is enrolled
        const enrollment = await Enrollment.findOne({ 
            student: studentId, 
            course: courseId 
        });

        const courseData = {
            ...course.toObject(),
            isEnrolled: !!enrollment,
            enrollmentInfo: enrollment ? {
                enrollmentDate: enrollment.enrollmentDate,
                progress: enrollment.progress,
                status: enrollment.status,
                completedLectures: enrollment.completedLectures
            } : null
        };

        res.json({
            success: true,
            data: courseData
        });
    } catch (error) {
        console.error('Error fetching course details:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch course details'
        });
    }
});

module.exports = router;