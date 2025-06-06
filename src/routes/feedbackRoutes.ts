import { Router } from 'express';
import { generateFeedback } from '../controllers/feedbackController.js';
import { verificationMiddleware } from '../middlewares/verifyUser.js';

const router = Router();

// Protected route that requires authentication
router.post('/generate', verificationMiddleware, generateFeedback);

export default router; 