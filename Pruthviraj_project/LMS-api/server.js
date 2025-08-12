const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const authRoutes = require('./apis/routes/authRoutes');
const courseRoutes = require('./apis/routes/courseRoutes');
const instructorRoutes = require('./apis/routes/instructorRoutes');
const studentRoutes = require('./apis/routes/studentRoutes');
const profileRoutes = require('./apis/routes/profileRoutes');
const connectDB = require('./apis/config/db');
const paymentRoutes = require('./apis/routes/paymentRoutes');



// Load environment variables
dotenv.config();

const app = express();
// Configure CORS based on environment
const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? ['https://learncomplexity.com', 'https://www.learncomplexity.com', 'https://accounts.google.com']
  : ['http://localhost:4200', 'https://learncomplexity.com', 'https://accounts.google.com'];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        
        // Check if the origin is in the allowed origins list
        if (allowedOrigins.indexOf(origin) !== -1) {
            return callback(null, true);
        }
        
        // Allow Google's domains for OAuth
        if (origin && (origin.includes('accounts.google.com') || origin.includes('googleapis.com'))) {
            return callback(null, true);
        }
        
        const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
        return callback(new Error(msg), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
        'Content-Type', 
        'Authorization', 
        'X-Requested-With',
        'Accept',
        'Origin',
        'Access-Control-Request-Method',
        'Access-Control-Request-Headers'
    ],
    exposedHeaders: ['Authorization'],
    preflightContinue: false,
    optionsSuccessStatus: 204
}));
// Handle preflight requests
app.options('*', (req, res) => {
    res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Length, X-Requested-With, Accept, Origin');
    res.header('Access-Control-Allow-Credentials', 'true');
    res.sendStatus(200);
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
// app.use('/api/upload', uploadRoutes);

// Connect to MongoDB before starting the server
connectDB().then(() => {
    // Mount the routes
    app.use('/api/auth', authRoutes);
    app.use('/api/course', courseRoutes);
    app.use('/api/instructor', instructorRoutes);
    app.use('/api/student', studentRoutes);
    app.use('/api/profile', profileRoutes);
    app.use('/api/payments',paymentRoutes);
   
    // Test route to verify server is working
    app.get('/test', (req, res) => {
        res.json({ message: 'Server is working' });
    });

    // Error handling middleware
    app.use((err, req, res, next) => {
        console.error(err.stack);
        res.status(500).json({
            success: false,
            message: 'Something broke on the server!',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    });
    app.use((req, res) => {
        console.log(`404 - Not Found: ${req.method} ${req.originalUrl}`);
        res.status(404).send(`Cannot ${req.method} ${req.originalUrl}`);
      });
    const PORT = process.env.PORT || 5000;
    const HOST = process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost';
    
    app.listen(PORT, HOST, () => {
        console.log(`🚀 Server running on http://${HOST}:${PORT}`);
        console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🔗 Test endpoint: http://${HOST}:${PORT}/test`);
        console.log(`💳 Payment endpoints: http://${HOST}:${PORT}/api/payments/orders`);
    });
});

// MongoDB Connection Event Handlers
mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected! Attempting to reconnect...');
});

mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err);
});

mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected!');
});
// app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
//     console.log(`Test endpoint: http://localhost:${PORT}/api/test`);
//     console.log(`Payment endpoints: http://localhost:${PORT}/api/payments/orders`);
//   });