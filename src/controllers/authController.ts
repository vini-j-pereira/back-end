import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Professional from '../models/Professional.js'; // Adicione esta linha
import type { StringValue } from 'ms';

const JWT_SECRET = process.env.JWT_SECRET as string;
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN as StringValue) || '24h';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, user_type, full_name, phone } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }

    // Hash password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = await User.create({
      email,
      password_hash,
      user_type,
      full_name,
      phone,
    });

    // Se for professional, criar perfil profissional
    if (user_type === 'professional') {
      // Importe o DocumentType do model Professional
      import('../models/Professional.js').then(async ({ DocumentType }) => {
        await Professional.create({
          user_id: user.id,
          document_type: DocumentType.CPF, // Usando a enum
          document_number: '00000000000', // Será atualizado pelo usuário
          service_radius: 10,
          rating: 0,
          is_verified: false,
        });
      });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        user_type: user.user_type,
        full_name: user.full_name,
        phone: user.phone,
      },
      token,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email }, include: ['professional'] });
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      user: {
        id: user.id,
        email: user.email,
        user_type: user.user_type,
        full_name: user.full_name,
        phone: user.phone,
        professional: user.professional,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: ['professional'],
      attributes: { exclude: ['password_hash'] },
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    // Em um sistema mais complexo, você pode:
    // 1. Invalidar o token no servidor (se usar blacklist)
    // 2. Limpar cookies (se estiver usando)
    // 3. Registrar o logout no sistema
    
    // Para MVP, apenas retornamos sucesso
    // O cliente deve remover o token do localStorage/sessionStorage
    
    res.json({ 
      message: 'Logout successful',
      note: 'Please remove the token from client-side storage'
    });
  } catch (error: any) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      error: 'Logout failed',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};