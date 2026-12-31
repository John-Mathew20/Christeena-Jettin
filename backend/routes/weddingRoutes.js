import express from 'express';
import { getWeddingBySlug } from '../controllers/weddingController.js';

const router = express.Router();

router.get('/:slug', getWeddingBySlug);

export default router;
