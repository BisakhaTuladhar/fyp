import { uploadToCloudinary, deleteFromCloudinary } from '../middleware/upload.js';
import AppError from '../utils/AppError.js';

// @desc    Upload single image
// @route   POST /api/upload/image
// @access  Private
export const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please upload an image file', 400));
    }

    const result = await uploadToCloudinary(req.file.buffer, 'images', 'image');

    res.status(200).json({
      success: true,
      data: {
        url: result.secure_url,
        public_id: result.public_id
      }
    });
  } catch (error) {
    console.error('Upload Error:', error);
    next(error);
  }
};

// @desc    Upload multiple images
// @route   POST /api/upload/images
// @access  Private
export const uploadImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next(new AppError('Please upload at least one image', 400));
    }

    if (req.files.length > 5) {
      return next(new AppError('Maximum 5 images allowed', 400));
    }

    const uploadPromises = req.files.map(file => 
      uploadToCloudinary(file.buffer, 'images', 'image')
    );
    
    const results = await Promise.all(uploadPromises);

    const urlsAndIds = results.map(r => ({
      url: r.secure_url,
      public_id: r.public_id
    }));

    res.status(200).json({
      success: true,
      data: urlsAndIds
    });
  } catch (error) {
    next(new AppError('Images upload failed', 500));
  }
};

// @desc    Upload video
// @route   POST /api/upload/video
// @access  Private
export const uploadVideo = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please upload a video file', 400));
    }

    const result = await uploadToCloudinary(req.file.buffer, 'videos', 'video');

    res.status(200).json({
      success: true,
      data: {
        url: result.secure_url,
        public_id: result.public_id
      }
    });
  } catch (error) {
    next(new AppError('Video upload failed', 500));
  }
};

// @desc    Upload document
// @route   POST /api/upload/document
// @access  Private
// Uses 'raw' so PDFs aren't mutated
export const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please upload a document file', 400));
    }

    const result = await uploadToCloudinary(req.file.buffer, 'documents', 'raw');

    res.status(200).json({
      success: true,
      data: {
        url: result.secure_url,
        public_id: result.public_id
      }
    });
  } catch (error) {
    next(new AppError('Document upload failed', 500));
  }
};

// @desc    Delete uploaded file
// @route   DELETE /api/upload/:publicId
// @access  Private
export const deleteFile = async (req, res, next) => {
  try {
    const { resourceType } = req.body; // Pass resourceType: 'image', 'video', 'raw' 
    await deleteFromCloudinary(req.params.publicId, resourceType || 'image');

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(new AppError('File deletion failed', 500));
  }
};
