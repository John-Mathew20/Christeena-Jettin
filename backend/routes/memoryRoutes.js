import express from 'express';
import {
  uploadMemory,
  getApprovedMemories,
  toggleLikeMemory,
  getMyUploads,
  deleteMyUpload,
} from '../controllers/memoryController.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';
import { uploadLimiter } from '../middleware/rateLimitMiddleware.js';
import { requireGuest, requireGuestUpload } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/upload', requireGuestUpload, uploadLimiter, uploadSingleImage, uploadMemory);
router.get('/approved', getApprovedMemories);
router.post('/:id/like', toggleLikeMemory);
router.get('/mine', requireGuest, getMyUploads);
router.delete('/:id', requireGuest, deleteMyUpload);

export default router;
