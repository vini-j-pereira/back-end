import { Request, Response } from 'express';
import { Notification, Professional, ServiceRequest, User } from '../models/index.js';

export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    // Buscar professional_id
    const professional = await Professional.findOne({ where: { user_id: req.user.id } });
    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    const { unreadOnly } = req.query;
    const where: any = { professional_id: professional.id };
    
    if (unreadOnly === 'true') {
      where.is_read = false;
    }

    const notifications = await Notification.findAll({
      where,
      include: [
        {
          model: ServiceRequest,
          as: 'service_request',
          include: [
            'category',
            {
              model: User,
              as: 'client',
              attributes: ['id', 'full_name']
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']],
      limit: 50
    });

    res.json({ notifications, count: notifications.length });
  } catch (error: any) {
    console.error('Erro ao buscar notificações:', error);
    res.status(500).json({ error: 'Erro ao buscar notificações', details: error.message });
  }
};

export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findByPk(notificationId, {
      include: [{
        model: Professional,
        as: 'professional'
      }]
    });

    if (!notification) {
      res.status(404).json({ error: 'Notificação não encontrada' });
      return;
    }

    // Verificar se a notificação pertence ao profissional
    if (notification.professional.user_id !== req.user.id) {
      res.status(403).json({ error: 'Você não tem permissão para marcar esta notificação como lida' });
      return;
    }

    notification.is_read = true;
    await notification.save();

    res.json({ message: 'Notificação marcada como lida', notification });
  } catch (error: any) {
    console.error('Erro ao marcar notificação como lida:', error);
    res.status(500).json({ error: 'Erro ao marcar notificação como lida', details: error.message });
  }
};

export const markAllAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const professional = await Professional.findOne({ where: { user_id: req.user.id } });
    if (!professional) {
      res.status(404).json({ error: 'Perfil profissional não encontrado' });
      return;
    }

    await Notification.update(
      { is_read: true },
      { where: { professional_id: professional.id, is_read: false } }
    );

    res.json({ message: 'Todas as notificações foram marcadas como lidas' });
  } catch (error: any) {
    console.error('Erro ao marcar todas as notificações como lidas:', error);
    res.status(500).json({ error: 'Erro ao marcar notificações como lidas', details: error.message });
  }
};

export const deleteNotification = async (req: Request, res: Response): Promise<void> => {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findByPk(notificationId, {
      include: [{
        model: Professional,
        as: 'professional'
      }]
    });

    if (!notification) {
      res.status(404).json({ error: 'Notificação não encontrada' });
      return;
    }

    // Verificar se a notificação pertence ao profissional
    if (notification.professional.user_id !== req.user.id) {
      res.status(403).json({ error: 'Você não tem permissão para excluir esta notificação' });
      return;
    }

    await notification.destroy();

    res.json({ message: 'Notificação excluída com sucesso' });
  } catch (error: any) {
    console.error('Erro ao excluir notificação:', error);
    res.status(500).json({ error: 'Erro ao excluir notificação', details: error.message });
  }
};