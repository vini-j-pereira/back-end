import { Request, Response } from 'express';
import { 
  ServiceRequest, 
  User, 
  Category, 
  Professional, 
  Notification,
  Service, // Adicione Service aqui
  ServiceRequestStatus // Adicione ServiceRequestStatus aqui
} from '../models/index.js';
import { Op } from 'sequelize';

export const createServiceRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      category_id,
      title,
      description,
      address,
      city,
      state,
      postal_code,
      latitude,
      longitude,
      budget
    } = req.body;

    // Verificar se categoria existe
    const category = await Category.findByPk(category_id);
    if (!category) {
      res.status(404).json({ error: 'Categoria não encontrada' });
      return;
    }

    // Criar solicitação usando o enum
    const serviceRequest = await ServiceRequest.create({
      client_id: req.user.id,
      category_id,
      title,
      description,
      address,
      city,
      state,
      postal_code,
      latitude,
      longitude,
      budget,
      status: ServiceRequestStatus.PENDING // Use o enum aqui
    });

    // Notificar profissionais próximos
    await notifyNearbyProfessionals(serviceRequest);

    // Carregar relações
    await serviceRequest.reload({
      include: ['client', 'category']
    });

    res.status(201).json({
      message: 'Solicitação criada com sucesso. Profissionais próximos serão notificados.',
      serviceRequest
    });
  } catch (error: any) {
    console.error('Erro ao criar solicitação:', error);
    res.status(500).json({ error: 'Erro ao criar solicitação', details: error.message });
  }
};

async function notifyNearbyProfessionals(serviceRequest: ServiceRequest): Promise<void> {
  try {
    // Buscar profissionais na mesma categoria e próximos
    const professionals = await Professional.findAll({
      where: {
        // Filtro por localização (simplificado)
        latitude: { 
          [Op.between]: [
            serviceRequest.latitude - 0.1, 
            serviceRequest.latitude + 0.1
          ] 
        },
        longitude: { 
          [Op.between]: [
            serviceRequest.longitude - 0.1, 
            serviceRequest.longitude + 0.1
          ] 
        }
      },
      include: [
        {
          model: Service,
          as: 'services',
          where: { category_id: serviceRequest.category_id }
        }
      ]
    });

    // Criar notificações
    const notifications = professionals.map(professional => ({
      professional_id: professional.id,
      service_request_id: serviceRequest.id,
      message: `Nova solicitação: ${serviceRequest.title}`
    }));

    if (notifications.length > 0) {
      await Notification.bulkCreate(notifications);
    }
  } catch (error) {
    console.error('Erro ao notificar profissionais:', error);
  }
}

export const getMyRequests = async (req: Request, res: Response): Promise<void> => {
  try {
    const requests = await ServiceRequest.findAll({
      where: { client_id: req.user.id },
      include: [
        'category',
        {
          model: Professional,
          as: 'accepted_professional',
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'full_name', 'phone']
          }]
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ requests, count: requests.length });
  } catch (error: any) {
    console.error('Erro ao buscar solicitações:', error);
    res.status(500).json({ error: 'Erro ao buscar solicitações', details: error.message });
  }
};

export const updateServiceRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const { requestId } = req.params;
    const { status, budget } = req.body;

    const request = await ServiceRequest.findByPk(requestId);
    if (!request) {
      res.status(404).json({ error: 'Solicitação não encontrada' });
      return;
    }

    // Verificar se o usuário é o dono da solicitação
    if (request.client_id !== req.user.id) {
      res.status(403).json({ error: 'Você não tem permissão para atualizar esta solicitação' });
      return;
    }

    // Atualizar campos permitidos
    if (status) {
      // Verificar se é um status válido
      const validStatuses = Object.values(ServiceRequestStatus);
      if (validStatuses.includes(status)) {
        request.status = status as ServiceRequestStatus;
      } else {
        res.status(400).json({ 
          error: 'Status inválido',
          validStatuses: validStatuses
        });
        return;
      }
    }
    
    if (budget !== undefined) request.budget = budget;

    await request.save();

    res.json({
      message: 'Solicitação atualizada com sucesso',
      request
    });
  } catch (error: any) {
    console.error('Erro ao atualizar solicitação:', error);
    res.status(500).json({ error: 'Erro ao atualizar solicitação', details: error.message });
  }
};

export const cancelServiceRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const { requestId } = req.params;

    const request = await ServiceRequest.findByPk(requestId);
    if (!request) {
      res.status(404).json({ error: 'Solicitação não encontrada' });
      return;
    }

    if (request.client_id !== req.user.id) {
      res.status(403).json({ error: 'Você não tem permissão para cancelar esta solicitação' });
      return;
    }

    // Usar o enum para comparações
    if (request.status === ServiceRequestStatus.CANCELLED) {
      res.status(400).json({ error: 'Solicitação já está cancelada' });
      return;
    }

    if (request.status === ServiceRequestStatus.COMPLETED) {
      res.status(400).json({ error: 'Não é possível cancelar uma solicitação já concluída' });
      return;
    }

    // Usar o enum para atribuição
    request.status = ServiceRequestStatus.CANCELLED;
    await request.save();

    res.json({ message: 'Solicitação cancelada com sucesso' });
  } catch (error: any) {
    console.error('Erro ao cancelar solicitação:', error);
    res.status(500).json({ error: 'Erro ao cancelar solicitação', details: error.message });
  }
};