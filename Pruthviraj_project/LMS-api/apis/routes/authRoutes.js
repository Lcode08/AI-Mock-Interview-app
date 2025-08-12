const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { OAuth2Client } = require('google-auth-library');
const { authMiddleware, isAdmin } = require('../middleware/authMiddleware');

// Initialize Google OAuth client
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Google login route
router.post('/google-login', async (req, res) => {
    try {
        console.log('Google login attempt:', { 
            hasCredential: !!req.body.credential,
            origin: req.headers.origin,
            userAgent: req.headers['user-agent']
        });
        
        const { credential } = req.body;
        if (!credential) {
            console.log('Missing Google credential in request');
            return res.status(400).json({
                success: false,
                message: 'Missing Google ID Token'
            });
        }

        // Check if Google Client ID is configured
        if (!process.env.GOOGLE_CLIENT_ID) {
            console.error('GOOGLE_CLIENT_ID environment variable not set');
            return res.status(500).json({
                success: false,
                message: 'Google OAuth not configured on server'
            });
        }

        console.log('Verifying Google token with client ID:', process.env.GOOGLE_CLIENT_ID.substring(0, 10) + '...');

        // Verify Google token
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();
        const email = payload.email;
        const name = payload.name;
        
        // Verify that the payload contains required information
        if (!email || !name) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Google token payload'
            });
        }

        // Check if user exists
        let user = await User.findOne({ email });
        
        // If user doesn't exist, create a new one
        if (!user) {
            // Generate a random password (user will never use this directly)
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(Math.random().toString(36).slice(-10), salt);
            
            // Determine role based on email (similar to your frontend logic)
            let role = 'student'; // Default role
            if (email === 'admin@gmail.com') {
                role = 'admin';
            } else if (email.includes('instructor') || email.endsWith('instructor.edu')) {
                role = 'instructor';
            }

            // Create new user
            user = new User({
                fullName: name,
                email,
                password: hashedPassword,
                role,
                googleId: payload.sub, // Store Google ID
                authProvider: 'google'
            });

            await user.save();
        } else {
            // If user exists but doesn't have googleId, update it
            if (!user.googleId) {
                user.googleId = payload.sub;
                user.authProvider = 'google';
                await user.save();
            }
        }

        // Generate JWT token
        const jwtToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET || '024bdda52882c138d31c6c8ba7daa83467a82a3619d93349182f7d4b479ab1e5',
            { expiresIn: '1h' }
        );

        return res.status(200).json({
            success: true,
            token: jwtToken,
            user: {
                id: user._id,
                email: user.email,
                fullName: user.fullName,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Google login error:', error);
        return res.status(500).json({
            success: false,
            message: 'Google authentication failed: ' + error.message
        });
    }
});

// Registration route (existing code)
router.post('/register', async (req, res) => {
    try {
        // Log the entire request body for debugging
        console.log('Registration request body:', req.body);

        const { fullName, email, password, role } = req.body;

        // More specific validation
        if (!fullName) {
            return res.status(400).json({
                success: false,
                message: 'Full name is required'
            });
        }

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        if (!password) {
            return res.status(400).json({
                success: false,
                message: 'Password is required'
            });
        }

        // Check if email is valid
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already registered with this email'
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user
        const newUser = new User({
            fullName,
            email,
            password: hashedPassword,
            role: role || 'student'
        });

        // Save user to database
        await newUser.save();

        // Generate JWT token
        const token = jwt.sign(
            { id: newUser._id, role: newUser.role },
            process.env.JWT_SECRET || '024bdda52882c138d31c6c8ba7daa83467a82a3619d93349182f7d4b479ab1e5',
            { expiresIn: '1h' }
        );

        return res.status(201).json({
            success: true,
            token,
            user: {
                id: newUser._id,
                email: newUser.email,
                fullName: newUser.fullName,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error in registration: ' + error.message
        });
    }
});

// Login route (existing code)
router.post('/login', async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: `Missing required fields: ${[
                    !email && 'email',
                    !password && 'password'
                ].filter(Boolean).join(', ')}`
            });
        }

        // Handle admin login separately
        if (role === 'admin' || email === "admin@gmail.com") {
            const ADMIN = {
                email: "admin@gmail.com",
                password: "admin123",
                role: "admin"
            };

            if (email === ADMIN.email && password === ADMIN.password) {
                const token = jwt.sign(
                    { id: 'admin', role: 'admin' },
                    process.env.JWT_SECRET || '024bdda52882c138d31c6c8ba7daa83467a82a3619d93349182f7d4b479ab1e5',
                    { expiresIn: '1h' }
                );

                return res.status(200).json({
                    success: true,
                    token,
                    user: { email, role: 'admin' }
                });
            }

            return res.status(401).json({
                success: false,
                message: 'Invalid admin credentials'
            });
        }

        // Find user (student or instructor)
        const user = await User.findOne({ email });
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'No user found with this email'
            });
        }

        // Compare password using bcrypt
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid password'
            });
        }

        // Generate token - use the user's actual role from database
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET || '024bdda52882c138d31c6c8ba7daa83467a82a3619d93349182f7d4b479ab1e5',
            { expiresIn: '1h' }
        );

        return res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                email: user.email,
                fullName: user.fullName,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error: ' + error.message
        });
    }
});

// Existing add-instructor route - Protected for admin only
router.post('/add-instructor', authMiddleware, isAdmin, async (req, res) => {
    try {
        const { email, password, fullName } = req.body;

        // Check if required fields are present
        if (!email || !password || !fullName) {
            return res.status(400).json({
                success: false,
                message: `Missing required fields: ${[
                    !email && 'email',
                    !password && 'password',
                    !fullName && 'fullName'
                ].filter(Boolean).join(', ')}`
            });
        }

        // Check if the user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Instructor already exists with this email'
            });
        }

        // Generate salt and hash password properly
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new instructor with hashed password
        const newInstructor = new User({
            email,
            password: hashedPassword,
            fullName,
            role: 'instructor'
        });

        await newInstructor.save();

        return res.status(201).json({
            success: true,
            message: 'Instructor added successfully',
            instructor: { email, fullName }
        });

    } catch (error) {
        console.error('Add instructor error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error: ' + error.message
        });
    }
});

// Token validation route
router.get('/validate-token', authMiddleware, async (req, res) => {
    try {
        // If we reach here, the token is valid (authMiddleware passed)
        
        // Handle admin token specially
        if (req.user.id === 'admin' && req.user.role === 'admin') {
            return res.status(200).json({
                valid: true,
                user: {
                    id: 'admin',
                    email: 'admin@gmail.com',
                    fullName: 'Administrator',
                    role: 'admin'
                }
            });
        }
        
        // Handle regular user tokens
        const user = await User.findById(req.user.id).select('-password');
        
        if (!user) {
            return res.status(401).json({
                valid: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            valid: true,
            user: {
                id: user._id,
                email: user.email,
                fullName: user.fullName,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Token validation error:', error);
        return res.status(401).json({
            valid: false,
            message: 'Invalid token'
        });
    }
});

// Get current user profile
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        // Handle admin profile specially
        if (req.user.id === 'admin' && req.user.role === 'admin') {
            return res.status(200).json({
                success: true,
                user: {
                    id: 'admin',
                    email: 'admin@gmail.com',
                    fullName: 'Administrator',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                }
            });
        }
        
        // Handle regular user profile
        const user = await User.findById(req.user.id).select('-password');
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        console.error('Profile fetch error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error: ' + error.message
        });
    }
});

module.exports = router;