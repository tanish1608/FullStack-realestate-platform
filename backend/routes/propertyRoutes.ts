import { Router } from 'express';
import { PropertyController } from '../controllers/propertyController';
import { authMiddleware } from '../middleware/auth';
import multer from 'multer';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// Public routes
router.get('/', PropertyController.getProperties);
router.get('/:id', PropertyController.getProperty);

// Protected routes
router.post('/', authMiddleware, PropertyController.createProperty);
router.post('/:id/images', authMiddleware, upload.array('images'), PropertyController.uploadImages);

export default router;