import { Router } from 'express';
import { 
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
} from '../controllers/notificationController.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

// Apenas profissionais podem acessar notificações
router.use(authenticate, authorize('professional'));

// Notificações
router.get('/', getNotifications);
router.put('/:notificationId/read', markAsRead);
router.put('/mark-all-read', markAllAsRead);
router.delete('/:notificationId', deleteNotification);

export default router;