// controllers/studentController.js
const User = require('../models/user');
const AWS = require('aws-sdk');
const multer = require('multer');
const s3 = require('multer-s3');

// --- S3 and Multer Setup ---
AWS.config.update({
  region: process.env.AWS_REGION, 
  accessKeyId: process.env.AWS_ACCESS_KEY_ID, 
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});
const s3Client = new AWS.S3();

const uploadPhoto = multer({
  storage: s3({
    s3: s3Client,
    bucket: process.env.AWS_BUCKET_NAME,
    acl: 'public-read',
    key: (req, file, cb) => {
      const extension = file.mimetype.split('/')[1];
      cb(null, `profile-photos/student_${req.studentId}_${Date.now()}.${extension}`);
    }
  }),
  limits: { fileSize: 1024 * 1024 * 5 }
}).single('profile_photo'); 


// --- Controller Functions ---

// @desc    GET /student/profile
exports.getStudentProfile = async (req, res) => {
  try {
    const student = await User.findById(req.studentId).select('-password_hash');
    if (!student) return res.status(404).json({ message: 'Profile not found.' });

    res.status(200).json({ message: 'Profile fetched successfully.', profile: student });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    PUT /student/profile
exports.updateStudentProfile = async (req, res) => {
  const { first_name, last_name } = req.body;
  
  if (!first_name || !last_name) return res.status(400).json({ message: 'Required fields missing.' });

  try {
    const updatedStudent = await User.findByIdAndUpdate(
      req.studentId,
      { $set: { first_name, last_name } },
      { new: true }
    ).select('-password_hash');

    if (!updatedStudent) return res.status(404).json({ message: 'Profile not found for update.' });

    res.status(200).json({ message: 'Profile updated successfully.', profile: updatedStudent });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    POST /student/profile/photo
exports.uploadProfilePhoto = async (req, res) => {
  uploadPhoto(req, res, async (err) => {
    
    if (err instanceof multer.MulterError) return res.status(400).json({ message: `Upload Error: ${err.message}` });
    if (err) return res.status(500).json({ message: `Internal Server Error: ${err.message}` });
    if (!req.file) return res.status(400).json({ message: 'Bad Request: No file uploaded.' });

    const photoUrl = req.file.location;

    try {
      await User.findByIdAndUpdate(req.studentId, { $set: { profile_photo_url: photoUrl } });
      
      res.status(201).json({ message: 'Photo uploaded successfully.', profile_photo_url: photoUrl });
      
    } catch (dbError) {
      console.error(dbError.message);
      res.status(500).json({ message: 'Database update failed after S3 upload.' });
    }
  });
};