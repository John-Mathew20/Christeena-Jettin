import express from 'express';
import { guestLogin, guestQRLogin, adminLogin, getMe, logout } from '../controllers/authController.js';
import { authLimiter } from '../middleware/rateLimitMiddleware.js';

const router = express.Router();

router.post('/guest', authLimiter, guestLogin);
router.post('/guest/qr', authLimiter, guestQRLogin);
router.post('/admin', authLimiter, adminLogin);
router.get('/me', getMe);
router.post('/logout', logout);

export default router;
