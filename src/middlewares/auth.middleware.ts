import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js'; // Mudar para import do index

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      res.status(401).json({ error: 'Token de autenticação não fornecido' });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    const user = await User.findByPk(decoded.id, {
      include: ['professional'],
    });

    if (!user) {
      res.status(401).json({ error: 'Usuário não encontrado' });
      return;
    }

    if (!user.is_active) {
      res.status(401).json({ error: 'Usuário inativo' });
      return;
    }

    req.user = user;
    next();
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      res.status(401).json({ error: 'Token inválido' });
    } else if (error.name === 'TokenExpiredError') {
      res.status(401).json({ error: 'Token expirado' });
    } else {
      res.status(401).json({ error: 'Falha na autenticação' });
    }
  }
};

export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Não autorizado' });
      return;
    }

    if (!roles.includes(req.user.user_type)) {
      res.status(403).json({ 
        error: 'Acesso negado', 
        message: 'Você não tem permissão para acessar este recurso' 
      });
      return;
    }

    next();
  };
};