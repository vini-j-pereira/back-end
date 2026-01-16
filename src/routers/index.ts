import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './auth.routes.js';
import professionalRoutes from './professional.routes.js';
import serviceRoutes from './service.routes.js';
import serviceRequestRoutes from './serviceRequest.routes.js';
import notificationRoutes from './notification.routes.js';

const router = Router();

// Rotas públicas
router.use('/auth', authRoutes);

// Rotas protegidas
router.use('/users', userRoutes);
router.use('/professionals', professionalRoutes);
router.use('/services', serviceRoutes);
router.use('/service-requests', serviceRequestRoutes);
router.use('/notifications', notificationRoutes);

export default router;