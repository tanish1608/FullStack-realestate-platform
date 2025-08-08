import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Ensure routes are protected by auth middleware
router.use(authMiddleware);

router.get('/properties', DashboardController.getUserProperties);
router.get('/favorites', DashboardController.getUserFavorites);

export default router;