import { Router } from 'express';
import { getSubmissions, submitCode } from '../controllers/submissionController.js';
import { validateSubmission } from '../middleware/validationMiddleware.js';
import { submitLimiter } from '../middleware/rateLimiter.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/submissions', authMiddleware, getSubmissions);
router.post('/submit', authMiddleware, submitLimiter, validateSubmission, submitCode);

export default router;
