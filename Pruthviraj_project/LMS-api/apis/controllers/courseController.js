const Course = require('../models/Course');
const { uploadToS3, generatePresignedUrl } = require('../services/s3Services');

const saveCourse = async (req, res) => {
  try {
    console.log('Received files:', {
      thumbnail: req.files?.thumbnail?.[0]?.originalname,
      video: req.files?.video?.[0]?.originalname
    });
    // Debug logging
    console.log('Request body keys:', Object.keys(req.body));
    console.log('Files received:', req.files ? Object.keys(req.files) : 'No files');
    
    // 1. Get files from request
    const files = req.files;

    // 2. Get course data - CRITICAL FIX: Check how data is being sent
    let courseData;
    
    // Try different ways the data might be coming in
    if (req.body.data) {
      try {
        // If data is a JSON string
        courseData = typeof req.body.data === 'string' 
          ? JSON.parse(req.body.data) 
          : req.body.data;
      } catch (error) {
        console.error('Error parsing req.body.data:', error);
        // If parsing fails, maybe the whole body is the data?
        courseData = req.body;
      }
    } else {
      // Maybe the entire body is the JSON data?
      courseData = req.body;
    }
    
    console.log('Course data extracted:', Object.keys(courseData));

    // Ensure we have the minimum required data structure
    if (!courseData || !courseData.basicInfo || !courseData.basicInfo.title) {
      return res.status(400).json({
        success: false,
        message: "Missing required course data"
      });
    }
    
    // Process boolean conversions - handle various ways booleans might be sent
    const processedBasicInfo = {
      ...courseData.basicInfo,
      featured: courseData.basicInfo.featured === true || 
               courseData.basicInfo.featured === 'true' || 
               courseData.basicInfo.featured === 'yes'
    };

    // Handle file uploads
    const mediaUploads = {};
    
    if (files && files.thumbnail && files.thumbnail[0]) {
      mediaUploads.thumbnailUrl = await uploadToS3(
        files.thumbnail[0], 
        'thumbnails'
      );
      console.log('Thumbnail uploaded to:', mediaUploads.thumbnailUrl);
    }

    if (files && files.video && files.video[0]) {
      mediaUploads.videoUrl = await uploadToS3(
        files.video[0], 
        'videos'
      );
      console.log('Video uploaded to:', mediaUploads.videoUrl);
    }

    // Extract FAQs from accordions if present
    const faqs = [];
    if (courseData.faqs && Array.isArray(courseData.faqs)) {
      courseData.faqs.forEach(faq => {
        faqs.push({
          question: faq.question,
          answer: faq.answer,
          isEnabled: faq.isEnabled === true || 
                    faq.isEnabled === 'true' || 
                    faq.isEnabled === 'Enable'
        });
      });
    }

    // Extract pricing information
    const pricingInfo = {
      isFree: courseData.pricing?.isFree === true || 
              courseData.pricing?.isFree === 'true',
      price: courseData.pricing?.price || 0,
      hasDiscount: courseData.pricing?.hasDiscount === true || 
                  courseData.pricing?.hasDiscount === 'true',
      discountPrice: courseData.pricing?.discountPrice || 0,
      expiryType: courseData.pricing?.expiryType || 'lifetime',
      expiryMonths: courseData.pricing?.expiryType === 'limited' ? 
                   (courseData.pricing?.expiryMonths || 1) : undefined
    };

    // CRITICAL FIX: Ensure basic structure of course object matches updated schema
    const completeCourse = {
      basicInfo: {
        title: processedBasicInfo.title,
        category: processedBasicInfo.category || 'Uncategorized',
        level: processedBasicInfo.level || 'Beginner',
        shortDescription: processedBasicInfo.shortDescription || '',
        description: processedBasicInfo.description || 'No description provided',
        learnings: processedBasicInfo.learnings || [],
        requirements: processedBasicInfo.requirements || [],
        featured: processedBasicInfo.featured
      },
      media: {
        ...(courseData.media || {}),
        ...mediaUploads,
        videoSourceType: courseData.media?.videoSourceType || 
          (files?.video ? 'upload' : 'external')
      },
      curriculum: courseData.curriculum || [],
      additionalInfo: {
        faqs: faqs,
        tags: courseData.tags || [],
        messageToReviewer: courseData.messageToReviewer || '',
        contentRightsConfirmed: courseData.contentRightsConfirmed === true || 
                               courseData.contentRightsConfirmed === 'true'
      },
      pricing: pricingInfo,
      status: 'under_review'
    };

    console.log('Attempting to save course to MongoDB...');
    
    // CRITICAL: Save to MongoDB with proper error handling
    try {
      const newCourse = await Course.create(completeCourse);
      console.log('Course saved successfully with ID:', newCourse._id);
      
      res.status(201).json({
        success: true,
        message: 'Course submitted for review',
        course: newCourse
      });
    } catch (dbError) {
      console.error('MongoDB save error:', dbError);
      // Return detailed validation errors if available
      if (dbError.name === 'ValidationError') {
        const validationErrors = {};
        for (const field in dbError.errors) {
          validationErrors[field] = dbError.errors[field].message;
        }
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: validationErrors
        });
      }
      throw dbError; // Re-throw for the outer catch block
    }

  } catch (error) {
    console.error('Error saving course:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};


// Get all courses
const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get single course
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ 
        success: false, 
        error: 'Course not found' 
      });
    }
    res.status(200).json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update course
const updateCourse = async (req, res) => {
  try {
    // Parse course data
    let courseData = req.body.data ? JSON.parse(req.body.data) : req.body;
    
    // Find existing course
    let course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ 
        success: false, 
        error: 'Course not found' 
      });
    }

    // Handle file uploads
    if (req.files?.thumbnail?.[0]) {
      course.media.thumbnailUrl = await uploadToS3(
        req.files.thumbnail[0], 
        'thumbnails'
      );
    }
    if (req.files?.video?.[0]) {
      course.media.videoUrl = await uploadToS3(
        req.files.video[0], 
        'videos'
      );
      course.media.videoSourceType = 'upload';
    }

    // Update course fields
    course = Object.assign(course, courseData);
    course.updatedAt = Date.now();
    
    await course.save();
    res.status(200).json({ 
      success: true, 
      data: course 
    });
    
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// Delete course
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ 
        success: false, 
        error: 'Course not found' 
      });
    }
    res.status(200).json({ 
      success: true, 
      data: {} 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

module.exports = { 
  saveCourse,
  getPresignedUrl: generatePresignedUrl,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse
};