import express from 'express';
import {
  getDashboardStats,
  getPendingPhotos,
  getApprovedPhotos,
  approvePhoto,
  rejectPhoto,
  batchApprovePhotos,
  deletePhoto,
  updateCouplePhotograph,
  updateVenuePhotograph,
  getSettings,
  updateSettings,
  updateWeddingAudio,
  getGuests,
  createGuest,
  generateGuestQR,
} from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { uploadSingleAudio, uploadSingleImage } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All routes here require admin authorization
router.use(requireAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/photos/pending', getPendingPhotos);
router.get('/photos/approved', getApprovedPhotos);
router.patch('/photos/:id/approve', approvePhoto);
router.patch('/photos/:id/reject', rejectPhoto);
router.post('/photos/batch-approve', batchApprovePhotos);
router.delete('/photos/:id', deletePhoto);

// Invitation Assets & Settings
router.post('/assets/couple-image', uploadSingleImage, updateCouplePhotograph);
router.post('/assets/venue-image/:eventId', uploadSingleImage, updateVenuePhotograph);
router.post('/assets/audio', uploadSingleAudio, updateWeddingAudio);
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

// Guest Management & QR
router.get('/guests', getGuests);
router.post('/guests', createGuest);
router.get('/guests/:id/qr', generateGuestQR);

export default router;
