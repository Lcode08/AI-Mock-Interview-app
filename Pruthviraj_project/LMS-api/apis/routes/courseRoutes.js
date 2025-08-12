const express = require('express');
const router = express.Router();
const multer = require('multer');
const { authMiddleware } = require('../middleware/authMiddleware');
const { 
  saveCourse,
  getPresignedUrl,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse
} = require('../controllers/courseController');
const validateCourse = require('../middleware/validateCourse');
// Configure multer with relaxed settings
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (req, file, cb) => {
    console.log(`Processing file upload: ${file.fieldname}, type: ${file.mimetype}`);
    
    // Only validate specific file types
    if (file.fieldname === 'thumbnail') {
      const allowed = ['image/jpeg', 'image/png', 'image/webp'];
      if (allowed.includes(file.mimetype)) return cb(null, true);
      return cb(new Error(`Invalid file type for thumbnail`), false);
    }
    
    if (file.fieldname === 'video') {
      const allowed = ['video/mp4', 'video/mpeg', 'video/quicktime'];
      if (allowed.includes(file.mimetype)) return cb(null, true);
      return cb(new Error(`Invalid file type for video`), false);
    }

    // Allow other fields by default
    cb(null, true);
  }
});

// Special debug route to test MongoDB connection
router.get('/test-db', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    res.json({
      connected: mongoose.connection.readyState === 1,
      dbName: mongoose.connection.name,
      models: Object.keys(mongoose.models)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// IMPORTANT: Temporary route without validation for testing
router.post('/add-test', 
  // Skip authMiddleware temporarily to eliminate it as a cause
  upload.fields([
    { name: 'thumbnail', required: false }, 
    { name: 'video', required: false }
  ]),
  // Skip validateCourse temporarily
  saveCourse
);

// Original route (keep this for production)
router.post('/add', 
  authMiddleware,
  upload.fields([
    { name: 'thumbnail', required: false }, 
    { name: 'video', required: false }
  ]),
  validateCourse,
  saveCourse
);

// GET all courses
router.get('/', getAllCourses);

// GET single course
router.get('/:id', getCourseById); 

// UPDATE course (supports file updates)
router.put('/:id', 
  authMiddleware,
  upload.fields([
    { name: 'thumbnail', required: false }, 
    { name: 'video', required: false }
  ]),
  validateCourse,
  updateCourse
);

// DELETE course
router.delete('/:id', authMiddleware, deleteCourse);

// Presigned URL route
router.post('/upload/presigned-url', getPresignedUrl);

module.exports = router;