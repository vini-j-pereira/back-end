import { Request, Response } from 'express';
import { Service, Professional, Category, User } from '../models/index.js'; // Adicione User aqui
import { Op } from 'sequelize';

export const createService = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category_id, title, description, price, price_type, duration, is_available } = req.body;

    // Verificar se categoria existe
    const category = await Category.findByPk(category_id);
    if (!category) {
      res.status(404).json({ error: 'Categoria não encontrada' });
      return;
    }

    // Buscar professional_id
    const professional = await Professional.findOne({ where: { user_id: req.user.id } });
    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    // Criar serviço
    const service = await Service.create({
      professional_id: professional.id,
      category_id,
      title,
      description,
      price,
      price_type,
      duration,
      is_available: is_available !== undefined ? is_available : true,
    });

    // Carregar relações
    await service.reload({
      include: ['professional', 'category']
    });

    res.status(201).json({
      message: 'Serviço criado com sucesso',
      service
    });
  } catch (error: any) {
    console.error('Erro ao criar serviço:', error);
    res.status(500).json({ error: 'Erro ao criar serviço', details: error.message });
  }
};

export const getMyServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const professional = await Professional.findOne({ where: { user_id: req.user.id } });
    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    const services = await Service.findAll({
      where: { professional_id: professional.id },
      include: ['category'],
      order: [['created_at', 'DESC']]
    });

    res.json({ services, count: services.length });
  } catch (error: any) {
    console.error('Erro ao buscar serviços:', error);
    res.status(500).json({ error: 'Erro ao buscar serviços', details: error.message });
  }
};

export const updateService = async (req: Request, res: Response): Promise<void> => {
  try {
    const { serviceId } = req.params;
    const updates = req.body;

    // Buscar serviço
    const service = await Service.findByPk(serviceId, {
      include: ['professional']
    });

    if (!service) {
      res.status(404).json({ error: 'Serviço não encontrado' });
      return;
    }

    // Verificar se o profissional é o dono do serviço
    if (service.professional.user_id !== req.user.id) {
      res.status(403).json({ error: 'Você não tem permissão para atualizar este serviço' });
      return;
    }

    // Atualizar campos
    await service.update(updates);

    // Recarregar com relações
    await service.reload({
      include: ['professional', 'category']
    });

    res.json({
      message: 'Serviço atualizado com sucesso',
      service
    });
  } catch (error: any) {
    console.error('Erro ao atualizar serviço:', error);
    res.status(500).json({ error: 'Erro ao atualizar serviço', details: error.message });
  }
};

export const deleteService = async (req: Request, res: Response): Promise<void> => {
  try {
    const { serviceId } = req.params;

    const service = await Service.findByPk(serviceId, {
      include: ['professional']
    });

    if (!service) {
      res.status(404).json({ error: 'Serviço não encontrado' });
      return;
    }

    // Verificar se o profissional é o dono do serviço
    if (service.professional.user_id !== req.user.id) {
      res.status(403).json({ error: 'Você não tem permissão para excluir este serviço' });
      return;
    }

    await service.destroy();

    res.json({ message: 'Serviço excluído com sucesso' });
  } catch (error: any) {
    console.error('Erro ao excluir serviço:', error);
    res.status(500).json({ error: 'Erro ao excluir serviço', details: error.message });
  }
};

export const searchServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category_id, min_price, max_price, search } = req.query;
    
    const where: any = { is_available: true };

    if (category_id) where.category_id = category_id;
    if (min_price) where.price = { ...where.price, [Op.gte]: parseFloat(min_price as string) };
    if (max_price) where.price = { ...where.price, [Op.lte]: parseFloat(max_price as string) };
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const services = await Service.findAll({
      where,
      include: [
        'category',
        {
          model: Professional,
          as: 'professional',
          include: [
            {
              model: User, // Agora User está importado
              as: 'user',
              attributes: ['id', 'full_name', 'rating']
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']],
      limit: 50
    });

    res.json({ services, count: services.length });
  } catch (error: any) {
    console.error('Erro ao buscar serviços:', error);
    res.status(500).json({ error: 'Erro ao buscar serviços', details: error.message });
  }
};