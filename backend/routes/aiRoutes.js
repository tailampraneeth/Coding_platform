import { Router } from 'express';
import { generateTestcases } from '../controllers/aiController.js';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/generate-testcases', authMiddleware, requireRole(['Teacher', 'Admin']), generateTestcases);

export default router;
