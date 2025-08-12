const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/authMiddleware');

// Middleware to ensure user is instructor
const isInstructor = (req, res, next) => {
    if (req.user.role !== 'instructor') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Instructor role required.'
        });
    }
    next();
};

// Get instructor dashboard stats
router.get('/dashboard-stats', authMiddleware, isInstructor, async (req, res) => {
    try {
        const instructorId = req.user.id;

        // Get instructor's courses
        const courses = await Course.find({ instructor: instructorId });
        const courseIds = courses.map(course => course._id);

        // Get enrollments for instructor's courses
        const enrollments = await Enrollment.find({ course: { $in: courseIds } })
            .populate('student', 'fullName email')
            .populate('course', 'basicInfo.title');

        // Calculate stats
        const totalCourses = courses.length;
        const activeCourses = courses.filter(course => course.status === 'published').length;
        const completedCourses = courses.filter(course => course.status === 'completed').length;
        const totalStudents = enrollments.length;
        const totalEarnings = enrollments.reduce((sum, enrollment) => {
            const course = courses.find(c => c._id.toString() === enrollment.course._id.toString());
            return sum + (course?.pricing?.price || 0);
        }, 0);

        // Recent enrollments (last 10)
        const recentEnrollments = await Enrollment.find({ course: { $in: courseIds } })
            .populate('student', 'fullName email')
            .populate('course', 'basicInfo.title')
            .sort({ enrollmentDate: -1 })
            .limit(10);

        res.json({
            success: true,
            data: {
                stats: {
                    totalCourses,
                    activeCourses,
                    completedCourses,
                    totalStudents,
                    totalEarnings
                },
                recentEnrollments: recentEnrollments.map(enrollment => ({
                    id: enrollment._id,
                    studentName: enrollment.student.fullName,
                    studentEmail: enrollment.student.email,
                    courseTitle: enrollment.course.basicInfo.title,
                    enrollmentDate: enrollment.enrollmentDate,
                    progress: enrollment.progress,
                    status: enrollment.status
                }))
            }
        });
    } catch (error) {
        console.error('Error fetching instructor dashboard stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard statistics'
        });
    }
});

// Get instructor's courses
router.get('/courses', authMiddleware, isInstructor, async (req, res) => {
    try {
        const instructorId = req.user.id;
        const { page = 1, limit = 10, status, search } = req.query;

        let query = { instructor: instructorId };
        
        if (status) {
            query.status = status;
        }

        if (search) {
            query.$or = [
                { 'basicInfo.title': { $regex: search, $options: 'i' } },
                { 'basicInfo.description': { $regex: search, $options: 'i' } }
            ];
        }

        const courses = await Course.find(query)
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Course.countDocuments(query);

        // Get enrollment count for each course
        const coursesWithStats = await Promise.all(courses.map(async (course) => {
            const enrollmentCount = await Enrollment.countDocuments({ course: course._id });
            return {
                ...course.toObject(),
                enrollmentCount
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
        console.error('Error fetching instructor courses:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch courses'
        });
    }
});

// Get students enrolled in instructor's courses
router.get('/students', authMiddleware, isInstructor, async (req, res) => {
    try {
        const instructorId = req.user.id;
        const { page = 1, limit = 10, courseId, search } = req.query;

        // Get instructor's courses
        let courseQuery = { instructor: instructorId };
        if (courseId) {
            courseQuery._id = courseId;
        }
        
        const courses = await Course.find(courseQuery);
        const courseIds = courses.map(course => course._id);

        // Build enrollment query
        let enrollmentQuery = { course: { $in: courseIds } };

        const enrollments = await Enrollment.find(enrollmentQuery)
            .populate('student', 'fullName email createdAt')
            .populate('course', 'basicInfo.title')
            .sort({ enrollmentDate: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        let filteredEnrollments = enrollments;

        // Apply search filter if provided
        if (search) {
            filteredEnrollments = enrollments.filter(enrollment => 
                enrollment.student.fullName.toLowerCase().includes(search.toLowerCase()) ||
                enrollment.student.email.toLowerCase().includes(search.toLowerCase()) ||
                enrollment.course.basicInfo.title.toLowerCase().includes(search.toLowerCase())
            );
        }

        const total = await Enrollment.countDocuments(enrollmentQuery);

        // Format response data
        const studentsData = filteredEnrollments.map(enrollment => ({
            studentId: enrollment.student._id,
            studentName: enrollment.student.fullName,
            studentEmail: enrollment.student.email,
            enrollDate: enrollment.enrollmentDate,
            progress: `${enrollment.progress}%`,
            courseTitle: enrollment.course.basicInfo.title,
            status: enrollment.status,
            img: 'user-01.jpg' // Default image, can be customized later
        }));

        res.json({
            success: true,
            data: {
                students: studentsData,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Error fetching instructor students:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch students'
        });
    }
});

// Get specific student details
router.get('/students/:studentId', authMiddleware, isInstructor, async (req, res) => {
    try {
        const instructorId = req.user.id;
        const { studentId } = req.params;

        // Get instructor's courses
        const courses = await Course.find({ instructor: instructorId });
        const courseIds = courses.map(course => course._id);

        // Get student's enrollments in instructor's courses
        const enrollments = await Enrollment.find({ 
            student: studentId, 
            course: { $in: courseIds } 
        })
        .populate('student', 'fullName email createdAt')
        .populate('course', 'basicInfo.title basicInfo.description pricing.price');

        if (enrollments.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found in your courses'
            });
        }

        const student = enrollments[0].student;
        const studentCourses = enrollments.map(enrollment => ({
            courseId: enrollment.course._id,
            courseTitle: enrollment.course.basicInfo.title,
            courseDescription: enrollment.course.basicInfo.description,
            enrollmentDate: enrollment.enrollmentDate,
            progress: enrollment.progress,
            status: enrollment.status,
            price: enrollment.course.pricing.price,
            completedLectures: enrollment.completedLectures.length,
            lastAccessed: enrollment.lastAccessedAt
        }));

        res.json({
            success: true,
            data: {
                student: {
                    id: student._id,
                    fullName: student.fullName,
                    email: student.email,
                    joinDate: student.createdAt,
                    totalCourses: studentCourses.length,
                    averageProgress: Math.round(
                        studentCourses.reduce((sum, course) => sum + course.progress, 0) / studentCourses.length
                    )
                },
                courses: studentCourses
            }
        });
    } catch (error) {
        console.error('Error fetching student details:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch student details'
        });
    }
});

// Create new course
router.post('/courses', authMiddleware, isInstructor, async (req, res) => {
    try {
        const instructorId = req.user.id;
        const courseData = {
            ...req.body,
            instructor: instructorId
        };

        const course = new Course(courseData);
        await course.save();

        res.status(201).json({
            success: true,
            message: 'Course created successfully',
            data: course
        });
    } catch (error) {
        console.error('Error creating course:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create course'
        });
    }
});

// Update course
router.put('/courses/:courseId', authMiddleware, isInstructor, async (req, res) => {
    try {
        const instructorId = req.user.id;
        const { courseId } = req.params;

        const course = await Course.findOne({ _id: courseId, instructor: instructorId });
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found or you do not have permission to edit it'
            });
        }

        Object.assign(course, req.body);
        await course.save();

        res.json({
            success: true,
            message: 'Course updated successfully',
            data: course
        });
    } catch (error) {
        console.error('Error updating course:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update course'
        });
    }
});

// Delete course
router.delete('/courses/:courseId', authMiddleware, isInstructor, async (req, res) => {
    try {
        const instructorId = req.user.id;
        const { courseId } = req.params;

        const course = await Course.findOne({ _id: courseId, instructor: instructorId });
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found or you do not have permission to delete it'
            });
        }

        // Check if there are active enrollments
        const activeEnrollments = await Enrollment.countDocuments({ 
            course: courseId, 
            status: 'active' 
        });

        if (activeEnrollments > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete course with active enrollments'
            });
        }

        await Course.findByIdAndDelete(courseId);

        res.json({
            success: true,
            message: 'Course deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting course:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete course'
        });
    }
});

module.exports = router;