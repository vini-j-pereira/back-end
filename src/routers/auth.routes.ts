import { Router } from 'express';
import { 
  register, 
  login, 
  getProfile, 
  logout 
} from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { 
  registerSchema, 
  loginSchema 
} from '../validators/auth.validator.js';

const router = Router();

// Rota pública - Registro
router.post('/register', validate(registerSchema), register);

// Rota pública - Login
router.post('/login', validate(loginSchema), login);

// Rotas protegidas - Requer autenticação
router.get('/profile', authenticate, getProfile);
router.post('/logout', authenticate, logout);

export default router;

