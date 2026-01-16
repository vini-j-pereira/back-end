import { Request, Response } from 'express';
import { 
  User, 
  Professional, 
  Service, 
  ServiceRequest,
  Category,
  DocumentType,
  ServiceRequestStatus,
  PriceType 
} from '../models/index.js';
import { Op } from 'sequelize';

// Função auxiliar para calcular distância (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Raio da Terra em km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distância em km
}

// 1. Obter perfil profissional
export const getProfessionalProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const professional = await Professional.findOne({
      where: { user_id: req.user.id },
      include: [
        { 
          model: User, 
          as: 'user',
          attributes: { exclude: ['password_hash'] }
        },
        {
          model: Service,
          as: 'services',
          include: ['category']
        }
      ]
    });

    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    res.json({ professional });
  } catch (error: any) {
    console.error('Erro ao buscar perfil profissional:', error);
    res.status(500).json({ error: 'Erro ao buscar perfil profissional', details: error.message });
  }
};

// 2. Atualizar perfil profissional
export const updateProfessionalProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      document_type, 
      document_number, 
      business_name, 
      service_radius, 
      experience_years, 
      about,
      latitude,
      longitude
    } = req.body;

    const professional = await Professional.findOne({ where: { user_id: req.user.id } });
    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    // Verificar se documento já existe (se estiver sendo alterado)
    if (document_number && document_number !== professional.document_number) {
      const existingDoc = await Professional.findOne({ where: { document_number } });
      if (existingDoc) {
        res.status(400).json({ error: 'Documento já cadastrado' });
        return;
      }
    }

    // Atualizar campos
    if (document_type) {
      // Verificar se é um valor válido do enum
      if (document_type === 'cpf' || document_type === 'cnpj') {
        professional.document_type = document_type;
      }
    }
    
    if (document_number) professional.document_number = document_number;
    if (business_name !== undefined) professional.business_name = business_name;
    if (service_radius) professional.service_radius = service_radius;
    if (experience_years !== undefined) professional.experience_years = experience_years;
    if (about !== undefined) professional.about = about;
    if (latitude !== undefined) professional.latitude = latitude;
    if (longitude !== undefined) professional.longitude = longitude;

    await professional.save();

    res.json({
      message: 'Perfil profissional atualizado com sucesso',
      professional
    });
  } catch (error: any) {
    console.error('Erro ao atualizar perfil profissional:', error);
    res.status(500).json({ error: 'Erro ao atualizar perfil profissional', details: error.message });
  }
};

// 3. Obter solicitações disponíveis no raio de atuação
export const getAvailableRequests = async (req: Request, res: Response): Promise<void> => {
  try {
    const professional = await Professional.findOne({ 
      where: { user_id: req.user.id },
      attributes: ['id', 'latitude', 'longitude', 'service_radius']
    });

    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    // Se não tiver localização configurada
    if (!professional.latitude || !professional.longitude) {
      res.status(400).json({ 
        error: 'Localização não configurada',
        message: 'Configure sua localização para ver solicitações próximas' 
      });
      return;
    }

    const { latitude, longitude, service_radius } = professional;
    const radiusInKm = service_radius || 10;

    // Calcular limites geográficos (aproximação simplificada)
    const latRange = 0.009 * radiusInKm; // 1km ≈ 0.009 graus
    const lngRange = 0.009 * radiusInKm / Math.cos(latitude * Math.PI / 180);

    // Buscar solicitações pendentes dentro do raio - CORREÇÃO: usar o enum
    const requests = await ServiceRequest.findAll({
      where: {
        status: ServiceRequestStatus.PENDING, // Usando o enum
        latitude: { 
          [Op.between]: [latitude - latRange, latitude + latRange] 
        },
        longitude: { 
          [Op.between]: [longitude - lngRange, longitude + lngRange] 
        },
      },
      include: [
        { 
          model: User, 
          as: 'client', 
          attributes: ['id', 'full_name', 'phone'] 
        },
        { 
          model: Category,
          as: 'category',
          attributes: ['id', 'name']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: 50
    });

    // Calcular distância para cada solicitação
    const requestsWithDistance = requests.map(request => {
      const distance = calculateDistance(
        latitude,
        longitude,
        request.latitude,
        request.longitude
      );
      
      return {
        ...request.toJSON(),
        distance: parseFloat(distance.toFixed(2)) // km com 2 casas decimais
      };
    });

    // Filtrar por distância real
    const nearbyRequests = requestsWithDistance.filter(
      request => request.distance <= radiusInKm
    );

    res.json({ 
      requests: nearbyRequests, 
      count: nearbyRequests.length,
      professionalLocation: { latitude, longitude },
      searchRadius: radiusInKm
    });
  } catch (error: any) {
    console.error('Erro ao buscar solicitações:', error);
    res.status(500).json({ error: 'Erro ao buscar solicitações', details: error.message });
  }
};

// 4. Aceitar uma solicitação - CORREÇÃO: removida a chamada incorreta do enum
export const acceptRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const { requestId } = req.params;

    // CORREÇÃO: usar ServiceRequest.findByPk, não ServiceRequestStatus.ACCEPTED
    const request = await ServiceRequest.findByPk(requestId, {
      include: [
        { model: Category, as: 'category' },
        { model: User, as: 'client', attributes: ['id', 'full_name', 'phone'] }
      ]
    });
    
    if (!request) {
      res.status(404).json({ error: 'Solicitação não encontrada' });
      return;
    }

    // CORREÇÃO: usar o enum para comparação
    if (request.status !== ServiceRequestStatus.PENDING) {
      res.status(400).json({ 
        error: 'Solicitação já foi processada',
        currentStatus: request.status 
      });
      return;
    }

    const professional = await Professional.findOne({ 
      where: { user_id: req.user.id },
      attributes: ['id', 'user_id', 'latitude', 'longitude', 'service_radius']
    });
    
    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    // Verificar distância (opcional, mas recomendado)
    if (professional.latitude && professional.longitude) {
      const distance = calculateDistance(
        professional.latitude,
        professional.longitude,
        request.latitude,
        request.longitude
      );
      
      if (distance > (professional.service_radius || 10)) {
        res.status(400).json({ 
          error: 'Fora do raio de atuação',
          distance: parseFloat(distance.toFixed(2)),
          maxDistance: professional.service_radius 
        });
        return;
      }
    }

    // CORREÇÃO: usar o enum para atribuição
    request.status = ServiceRequestStatus.ACCEPTED;
    request.accepted_professional_id = professional.id;
    await request.save();

    // Recarregar com as associações atualizadas
    await request.reload({
      include: [
        { model: Category, as: 'category' },
        { model: User, as: 'client', attributes: ['id', 'full_name', 'phone'] },
        { 
          model: Professional, 
          as: 'accepted_professional',
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'full_name', 'phone']
          }]
        }
      ]
    });

    res.json({ 
      message: 'Solicitação aceita com sucesso',
      request 
    });
  } catch (error: any) {
    console.error('Erro ao aceitar solicitação:', error);
    res.status(500).json({ error: 'Erro ao aceitar solicitação', details: error.message });
  }
};

// 5. Buscar serviços do profissional
export const getMyServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const professional = await Professional.findOne({ 
      where: { user_id: req.user.id },
      attributes: ['id']
    });
    
    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    const services = await Service.findAll({
      where: { professional_id: professional.id },
      include: ['category'],
      order: [['created_at', 'DESC']]
    });

    res.json({ 
      services, 
      count: services.length 
    });
  } catch (error: any) {
    console.error('Erro ao buscar serviços:', error);
    res.status(500).json({ error: 'Erro ao buscar serviços', details: error.message });
  }
};

// 6. Buscar solicitações aceitas pelo profissional
export const getAcceptedRequests = async (req: Request, res: Response): Promise<void> => {
  try {
    const professional = await Professional.findOne({ 
      where: { user_id: req.user.id },
      attributes: ['id']
    });
    
    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    const { status } = req.query;
    const where: any = { accepted_professional_id: professional.id };

    if (status) {
      where.status = status;
    }

    const requests = await ServiceRequest.findAll({
      where,
      include: [
        { 
          model: User, 
          as: 'client', 
          attributes: ['id', 'full_name', 'phone'] 
        },
        { 
          model: Category,
          as: 'category',
          attributes: ['id', 'name']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ 
      requests, 
      count: requests.length 
    });
  } catch (error: any) {
    console.error('Erro ao buscar solicitações aceitas:', error);
    res.status(500).json({ error: 'Erro ao buscar solicitações aceitas', details: error.message });
  }
};

// 7. Atualizar status de uma solicitação aceita - CORREÇÃO: usar enums
export const updateRequestStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { requestId } = req.params;
    const { status } = req.body;

    // Converter string para enum se necessário
    let statusEnum: ServiceRequestStatus;
    
    if (status === 'in_progress') {
      statusEnum = ServiceRequestStatus.IN_PROGRESS;
    } else if (status === 'completed') {
      statusEnum = ServiceRequestStatus.COMPLETED;
    } else if (status === 'cancelled') {
      statusEnum = ServiceRequestStatus.CANCELLED;
    } else {
      res.status(400).json({ 
        error: 'Status inválido',
        validStatuses: ['in_progress', 'completed', 'cancelled']
      });
      return;
    }

    const professional = await Professional.findOne({ 
      where: { user_id: req.user.id },
      attributes: ['id']
    });
    
    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    const request = await ServiceRequest.findOne({
      where: { 
        id: requestId,
        accepted_professional_id: professional.id 
      }
    });
    
    if (!request) {
      res.status(404).json({ error: 'Solicitação não encontrada ou não aceita por você' });
      return;
    }

    // Validar transições de status usando enums
    const validTransitions: Record<ServiceRequestStatus, ServiceRequestStatus[]> = {
      [ServiceRequestStatus.PENDING]: [],
      [ServiceRequestStatus.ACCEPTED]: [
        ServiceRequestStatus.IN_PROGRESS, 
        ServiceRequestStatus.CANCELLED
      ],
      [ServiceRequestStatus.IN_PROGRESS]: [
        ServiceRequestStatus.COMPLETED, 
        ServiceRequestStatus.CANCELLED
      ],
      [ServiceRequestStatus.COMPLETED]: [],
      [ServiceRequestStatus.CANCELLED]: []
    };

    const allowedNextStatuses = validTransitions[request.status] || [];
    
    if (!allowedNextStatuses.includes(statusEnum)) {
      res.status(400).json({ 
        error: 'Transição de status inválida',
        currentStatus: request.status,
        allowedNextStatuses: allowedNextStatuses.map(s => s.toString())
      });
      return;
    }

    request.status = statusEnum;
    await request.save();

    res.json({ 
      message: `Status da solicitação atualizado para '${status}'`,
      request 
    });
  } catch (error: any) {
    console.error('Erro ao atualizar status da solicitação:', error);
    res.status(500).json({ error: 'Erro ao atualizar status da solicitação', details: error.message });
  }
};

// 8. Obter estatísticas do profissional (opcional, mas útil)
export const getProfessionalStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const professional = await Professional.findOne({ 
      where: { user_id: req.user.id },
      attributes: ['id']
    });
    
    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    // Contar serviços
    const totalServices = await Service.count({
      where: { professional_id: professional.id }
    });

    const activeServices = await Service.count({
      where: { 
        professional_id: professional.id,
        is_available: true 
      }
    });

    // Contar solicitações
    const totalAcceptedRequests = await ServiceRequest.count({
      where: { accepted_professional_id: professional.id }
    });

    const pendingAcceptedRequests = await ServiceRequest.count({
      where: { 
        accepted_professional_id: professional.id,
        status: ServiceRequestStatus.ACCEPTED
      }
    });

    const inProgressRequests = await ServiceRequest.count({
      where: { 
        accepted_professional_id: professional.id,
        status: ServiceRequestStatus.IN_PROGRESS
      }
    });

    const completedRequests = await ServiceRequest.count({
      where: { 
        accepted_professional_id: professional.id,
        status: ServiceRequestStatus.COMPLETED
      }
    });

    res.json({ 
      stats: {
        services: {
          total: totalServices,
          active: activeServices,
          inactive: totalServices - activeServices
        },
        requests: {
          totalAccepted: totalAcceptedRequests,
          pending: pendingAcceptedRequests,
          inProgress: inProgressRequests,
          completed: completedRequests
        },
        rating: professional.rating || 0
      }
    });
  } catch (error: any) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ error: 'Erro ao buscar estatísticas', details: error.message });
  }
};