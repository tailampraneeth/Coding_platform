import { Router } from 'express';
import { getStudentAnalytics, getTeacherAnalytics } from '../controllers/analyticsController.js';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/student', authMiddleware, getStudentAnalytics);
router.get('/teacher', authMiddleware, requireRole(['Teacher', 'Admin']), getTeacherAnalytics);

export default router;
