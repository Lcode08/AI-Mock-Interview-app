const multer = require('multer');

const storage = multer.memoryStorage(); s

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'video/mp4'];
  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new Error('Invalid file type'), false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  limits: { fileSize: 300 * 1024 * 1024 }, // 100MB
  fileFilter
});

module.exports = upload;