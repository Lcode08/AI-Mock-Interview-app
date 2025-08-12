const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./apis/models/User');
const Course = require('./apis/models/Course');
const Enrollment = require('./apis/models/Enrollment');

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected Successfully...');
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error.message);
        process.exit(1);
    }
};

const seedData = async () => {
    try {
        // Clear existing data
        await User.deleteMany({});
        await Course.deleteMany({});
        await Enrollment.deleteMany({});

        console.log('🧹 Cleared existing data');

        // Create instructor
        const hashedPassword = await bcrypt.hash('password123', 10);
        
        const instructor = new User({
            fullName: 'John Instructor',
            email: 'instructor@example.com',
            password: hashedPassword,
            role: 'instructor'
        });
        await instructor.save();
        console.log('👨‍🏫 Created instructor');

        // Create students
        const student1 = new User({
            fullName: 'Alice Student',
            email: 'student1@example.com',
            password: hashedPassword,
            role: 'student'
        });
        await student1.save();

        const student2 = new User({
            fullName: 'Bob Student',
            email: 'student2@example.com',
            password: hashedPassword,
            role: 'student'
        });
        await student2.save();

        const student3 = new User({
            fullName: 'Charlie Student',
            email: 'student3@example.com',
            password: hashedPassword,
            role: 'student'
        });
        await student3.save();

        console.log('👨‍🎓 Created students');

        // Create courses
        const course1 = new Course({
            instructor: instructor._id,
            basicInfo: {
                title: 'JavaScript Fundamentals',
                category: 'Programming',
                level: 'Beginner',
                shortDescription: 'Learn the basics of JavaScript programming',
                description: 'A comprehensive course covering JavaScript fundamentals including variables, functions, objects, and more.',
                learnings: [
                    'Understand JavaScript syntax and structure',
                    'Work with variables and data types',
                    'Create and use functions',
                    'Manipulate DOM elements'
                ],
                requirements: [
                    'Basic computer knowledge',
                    'Text editor installed'
                ],
                featured: true
            },
            media: {
                thumbnailUrl: 'https://example.com/js-thumb.jpg',
                videoUrl: 'https://example.com/js-intro.mp4'
            },
            curriculum: [
                {
                    title: 'Introduction to JavaScript',
                    lectures: [
                        {
                            title: 'What is JavaScript?',
                            description: 'Introduction to JavaScript and its uses',
                            videoUrl: 'https://example.com/lecture1.mp4',
                            type: 'free',
                            duration: 15
                        },
                        {
                            title: 'Setting up Development Environment',
                            description: 'How to set up your coding environment',
                            videoUrl: 'https://example.com/lecture2.mp4',
                            type: 'premium',
                            duration: 20
                        }
                    ]
                },
                {
                    title: 'Variables and Data Types',
                    lectures: [
                        {
                            title: 'Understanding Variables',
                            description: 'Learn about JavaScript variables',
                            videoUrl: 'https://example.com/lecture3.mp4',
                            type: 'premium',
                            duration: 25
                        }
                    ]
                }
            ],
            pricing: {
                isFree: false,
                price: 99.99,
                hasDiscount: true,
                discountPrice: 79.99
            },
            status: 'published'
        });
        await course1.save();

        const course2 = new Course({
            instructor: instructor._id,
            basicInfo: {
                title: 'React for Beginners',
                category: 'Web Development',
                level: 'Intermediate',
                shortDescription: 'Learn React.js from scratch',
                description: 'Master React.js with hands-on projects and real-world examples.',
                learnings: [
                    'Build React components',
                    'Manage state with hooks',
                    'Handle events and forms',
                    'Create single-page applications'
                ],
                requirements: [
                    'Basic JavaScript knowledge',
                    'HTML and CSS fundamentals'
                ],
                featured: false
            },
            media: {
                thumbnailUrl: 'https://example.com/react-thumb.jpg',
                videoUrl: 'https://example.com/react-intro.mp4'
            },
            curriculum: [
                {
                    title: 'Getting Started with React',
                    lectures: [
                        {
                            title: 'What is React?',
                            description: 'Introduction to React library',
                            videoUrl: 'https://example.com/react-lecture1.mp4',
                            type: 'free',
                            duration: 18
                        }
                    ]
                }
            ],
            pricing: {
                isFree: false,
                price: 149.99,
                hasDiscount: false
            },
            status: 'published'
        });
        await course2.save();

        console.log('📚 Created courses');

        // Create enrollments
        const enrollment1 = new Enrollment({
            student: student1._id,
            course: course1._id,
            progress: 75,
            status: 'active',
            completedLectures: [
                { lectureId: 'lecture1', completedAt: new Date() },
                { lectureId: 'lecture2', completedAt: new Date() }
            ]
        });
        await enrollment1.save();

        const enrollment2 = new Enrollment({
            student: student2._id,
            course: course1._id,
            progress: 45,
            status: 'active',
            completedLectures: [
                { lectureId: 'lecture1', completedAt: new Date() }
            ]
        });
        await enrollment2.save();

        const enrollment3 = new Enrollment({
            student: student1._id,
            course: course2._id,
            progress: 20,
            status: 'active'
        });
        await enrollment3.save();

        const enrollment4 = new Enrollment({
            student: student3._id,
            course: course1._id,
            progress: 100,
            status: 'completed',
            completedLectures: [
                { lectureId: 'lecture1', completedAt: new Date() },
                { lectureId: 'lecture2', completedAt: new Date() },
                { lectureId: 'lecture3', completedAt: new Date() }
            ]
        });
        await enrollment4.save();

        console.log('📝 Created enrollments');

        console.log('\n✅ Database seeded successfully!');
        console.log('\n📋 Test Accounts:');
        console.log('👨‍🏫 Instructor: instructor@example.com / password123');
        console.log('👨‍🎓 Student 1: student1@example.com / password123');
        console.log('👨‍🎓 Student 2: student2@example.com / password123');
        console.log('👨‍🎓 Student 3: student3@example.com / password123');

    } catch (error) {
        console.error('❌ Error seeding database:', error);
    } finally {
        mongoose.connection.close();
    }
};

// Run the seed function
connectDB().then(() => {
    seedData();
});