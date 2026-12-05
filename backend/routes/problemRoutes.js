import { Router } from 'express';
import { getProblems, getProblemById, createProblem, updateProblem, deleteProblem } from '../controllers/problemController.js';
import { validateProblem } from '../middleware/validationMiddleware.js';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', authMiddleware, getProblems);
router.get('/:id', authMiddleware, getProblemById);
router.post('/', authMiddleware, requireRole(['Teacher', 'Admin']), validateProblem, createProblem);
router.put('/:id', authMiddleware, requireRole(['Teacher', 'Admin']), validateProblem, updateProblem);
router.delete('/:id', authMiddleware, requireRole(['Teacher', 'Admin']), deleteProblem);

export default router;
