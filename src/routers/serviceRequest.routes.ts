import { Router } from 'express';
import { 
  createServiceRequest,
  getMyRequests,
  updateServiceRequest,
  cancelServiceRequest
} from '../controllers/serviceRequestController.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { 
  createServiceRequestSchema, 
  updateServiceRequestSchema 
} from '../validators/serviceRequest.validator.js';

const router = Router();

// Todas as rotas requerem autenticação
router.use(authenticate);

// Solicitações de serviço
router.post('/', validate(createServiceRequestSchema), createServiceRequest);
router.get('/my-requests', getMyRequests);
router.put('/:requestId', validate(updateServiceRequestSchema), updateServiceRequest);
router.put('/:requestId/cancel', cancelServiceRequest);

export default router;