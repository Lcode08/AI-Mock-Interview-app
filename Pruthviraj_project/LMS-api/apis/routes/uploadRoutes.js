const express = require('express');
const router = express.Router();
const { upload } = require('../services/s3Services');
const courseController = require('../controllers/courseController');

// Unified file upload route
router.post('/:type', upload.single('file'), courseController.handleFileUpload);

module.exports = router;