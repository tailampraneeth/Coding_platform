import { Router } from 'express';
import { 
  getContests, 
  getContestById, 
  createContest, 
  joinContest, 
  getContestLeaderboard,
  updateContest,
  deleteContest
} from '../controllers/contestController.js';
import { validateContest } from '../middleware/validationMiddleware.js';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', authMiddleware, getContests);
router.get('/:id', authMiddleware, getContestById);
router.post('/', authMiddleware, requireRole(['Teacher', 'Admin']), validateContest, createContest);
router.put('/:id', authMiddleware, requireRole(['Teacher', 'Admin']), validateContest, updateContest);
router.delete('/:id', authMiddleware, requireRole(['Teacher', 'Admin']), deleteContest);
router.post('/:id/join', authMiddleware, joinContest);
router.get('/:id/leaderboard', authMiddleware, getContestLeaderboard);

export default router;
