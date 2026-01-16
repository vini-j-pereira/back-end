import { Router } from 'express';
import { 
  updateProfile, 
  changePassword, 
  deactivateAccount 
} from '../controllers/userController.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { updateProfileSchema } from '../validators/user.validator.js';

const router = Router();

// Todas as rotas requerem autenticação
router.use(authenticate);

// Perfil do usuário
router.put('/profile', validate(updateProfileSchema), updateProfile);
router.put('/change-password', changePassword);
router.put('/deactivate', deactivateAccount);

export default router;