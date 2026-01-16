import { Router } from 'express';
import { 
  createService,
  getMyServices,
  updateService,
  deleteService,
  searchServices
} from '../controllers/serviceController.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { 
  createServiceSchema, 
  updateServiceSchema 
} from '../validators/service.validator.js';

const router = Router();

// Rotas públicas
router.get('/search', searchServices);

// Rotas protegidas
router.use(authenticate);

// Apenas profissionais podem criar/gerenciar serviços
router.post('/', authorize('professional'), validate(createServiceSchema), createService);
router.get('/my-services', authorize('professional'), getMyServices);
router.put('/:serviceId', authorize('professional'), validate(updateServiceSchema), updateService);
router.delete('/:serviceId', authorize('professional'), deleteService);

export default router;