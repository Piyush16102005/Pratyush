const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { cloudinary, isConfigured } = require('../config/cloudinary');

// Configure disk storage for Multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../public/uploads');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File validator (images only)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only image files (JPEG, PNG, WEBP) are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

/**
 * Uploads local file to Cloudinary if available, otherwise retains local file path.
 * @param {Object} file - The file object injected by Multer.
 * @returns {Promise<string>} The image URL (Cloudinary or local server path).
 */
const processImageUpload = async (file) => {
  if (!file) return null;

  if (isConfigured) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'pratyush_quick_commerce',
        use_filename: true
      });
      
      // Remove temp local file once uploaded to Cloudinary
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      return result.secure_url;
    } catch (error) {
      console.error('⚠️ Cloudinary upload failed, using local storage fallback. Error:', error.message);
      return `/uploads/${file.filename}`;
    }
  }

  // Local storage path
  return `/uploads/${file.filename}`;
};

module.exports = {
  upload,
  processImageUpload
};
