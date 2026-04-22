import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';
import AppError from '../utils/AppError.js';
import dotenv from 'dotenv';
dotenv.config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure Multer memory storage
const storage = multer.memoryStorage();

// File size limits
const limits = {
  // We'll set a generic max limit, and handle specific validation per file type below
  fileSize: 50 * 1024 * 1024 // 50MB max total
};

// File type validation
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const allowedVideoTypes = ['video/mp4', 'video/webm'];
  const allowedAudioTypes = ['audio/mpeg', 'audio/wav'];
  const allowedDocTypes = ['application/pdf'];

  const allAllowed = [...allowedImageTypes, ...allowedVideoTypes, ...allowedAudioTypes, ...allowedDocTypes];

  if (!allAllowed.includes(file.mimetype)) {
    return cb(new AppError(`File type not supported: ${file.mimetype}`, 400), false);
  }

  // Check specific sizes
  const size = parseInt(req.headers['content-length']);
  
  if (allowedImageTypes.includes(file.mimetype) && size > 5 * 1024 * 1024) {
    return cb(new AppError('Image file size cannot exceed 5MB', 400), false);
  }
  if (allowedVideoTypes.includes(file.mimetype) && size > 50 * 1024 * 1024) {
    return cb(new AppError('Video file size cannot exceed 50MB', 400), false);
  }
  if (allowedDocTypes.includes(file.mimetype) && size > 10 * 1024 * 1024) {
    return cb(new AppError('Document file size cannot exceed 10MB', 400), false);
  }

  cb(null, true);
};

export const upload = multer({
  storage,
  limits,
  fileFilter
});

// Helper function to upload buffer to Cloudinary via streams
export const uploadToCloudinary = (fileBuffer, folder, resourceType = 'auto') => {
  return new Promise((resolve, reject) => {
    // Bypass for development if Cloudinary is not configured
    if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === 'your_cloud_name') {
      console.warn('[DEV W/O CREDENTIALS] Cloudinary not configured! Returning placeholder image URL.');
      return resolve({
        secure_url: `https://ui-avatars.com/api/?name=${folder}&background=random&size=512`,
        public_id: `mock_${Date.now()}`
      });
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `treties/${folder}`,
        resource_type: resourceType
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

export const deleteFromCloudinary = async (publicId, resourceType = 'auto') => {
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME || publicId.startsWith('mock_')) {
      return { result: 'ok' }; // Safely mock successful deletion
    }
    return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (error) {
    console.error(`Error deleting from Cloudinary: ${error.message}`);
    throw error;
  }
};
