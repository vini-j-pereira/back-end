import { Router } from 'express';
import { 
  getProfessionalProfile,
  updateProfessionalProfile,
  getAvailableRequests,
  acceptRequest,
  getMyServices,
  getAcceptedRequests,
  updateRequestStatus
} from '../controllers/professionalController.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { 
  createProfessionalSchema, 
  updateProfessionalSchema 
} from '../validators/professional.validator.js';

const router = Router();

// Apenas profissionais podem acessar estas rotas
router.use(authenticate, authorize('professional'));

// Perfil profissional
router.get('/profile', getProfessionalProfile);
router.put('/profile', validate(updateProfessionalSchema), updateProfessionalProfile);

// Serviços do profissional
router.get('/my-services', getMyServices);

// Solicitações disponíveis
router.get('/available-requests', getAvailableRequests);
router.post('/accept-request/:requestId', acceptRequest);

// Solicitações aceitas
router.get('/accepted-requests', getAcceptedRequests);
router.put('/accepted-requests/:requestId/status', updateRequestStatus);

export default router;