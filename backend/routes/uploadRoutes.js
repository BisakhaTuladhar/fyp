import express from 'express';
import {
  uploadImage,
  uploadImages,
  uploadVideo,
  uploadDocument,
  deleteFile
} from '../controllers/uploadController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Require auth for all upload routes
router.use(protect);

router.post('/image', upload.single('image'), uploadImage);
router.post('/images', upload.array('images', 5), uploadImages);
router.post('/video', upload.single('video'), uploadVideo);
router.post('/document', upload.single('document'), uploadDocument);
router.delete('/:publicId', deleteFile);

export default router;
