const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

const s3 = new AWS.S3();

const generatePresignedUrl = (fileType, folder = 'uploads') => {
  const key = `${folder}/${uuidv4()}-${Date.now()}`;
  
  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Fields: {
      key,
      'Content-Type': fileType
    },
    Expires: 600, // 10 minutes
    Conditions: [
      ['content-length-range', 0, 52428800] // 50MB limit
    ]
  };

  return new Promise((resolve, reject) => {
    s3.createPresignedPost(params, (err, data) => {
      if (err) reject(err);
      resolve(data);
    });
  });
};

const uploadToS3 = async (file, folder = 'uploads') => {
  try {
    if (!file || !file.buffer) {
      throw new Error('No file buffer provided');
    }

    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const key = `${folder}/${uuidv4()}-${sanitizedName}`;
    
    const params = {
      Bucket: process.env.S3_BUCKET_NAME,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      // ACL: 'public-read'
    };

    const result = await s3.upload(params).promise();
    return result.Location;
  } catch (error) {
    console.error('S3 Upload Error:', error);
    throw new Error(`File upload failed: ${error.message}`);
  }
};
module.exports = {
  generatePresignedUrl,
  uploadToS3
};