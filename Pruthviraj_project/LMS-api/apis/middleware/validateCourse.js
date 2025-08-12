const { body } = require('express-validator');

const validateCourse = [
  body('basicInfo.title')
    .trim()
    .isLength({ min: 10, max: 120 })
    .withMessage('Title must be between 10-120 characters'),
  
  body('basicInfo.category')
    .isIn(['IT', 'Management', 'Marketing', 'Finance', 'Productivity'])
    .withMessage('Invalid category'),
  
  body('basicInfo.level')
    .isIn(['Beginner', 'Intermediate', 'Advanced', 'Expert'])
    .withMessage('Invalid level'),
  
  body('media.videoSourceType')
    .isIn(['upload', 'youtube', 'vimeo', 'external'])
    .withMessage('Invalid video source type'),
  
  body('curriculum.*.lectures.*.duration')
    .isFloat({ min: 1, max: 600 })
    .withMessage('Lecture duration must be between 1-600 minutes'),
  
  body('settings.price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('settings.discountPrice')
    .custom((value, { req }) => {
      if (req.body.settings.isDiscounted && value >= req.body.settings.price) {
        throw new Error('Discount price must be less than regular price');
      }
      return true;
    })
];

module.exports = validateCourse;