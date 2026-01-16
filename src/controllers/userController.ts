import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { User } from '../models/index.js';

export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { full_name, phone, address, city, state, postal_code } = req.body;
    
    const user = await User.findByPk(req.user.id);
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    // Atualizar campos
    if (full_name) user.full_name = full_name;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (city) user.city = city;
    if (state) user.state = state;
    if (postal_code) user.postal_code = postal_code;

    await user.save();

    res.json({
      message: 'Perfil atualizado com sucesso',
      user: {
        id: user.id,
        email: user.email,
        user_type: user.user_type,
        full_name: user.full_name,
        phone: user.phone,
        address: user.address,
        city: user.city,
        state: user.state,
        postal_code: user.postal_code,
        is_active: user.is_active,
      }
    });
  } catch (error: any) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({ error: 'Erro ao atualizar perfil', details: error.message });
  }
};

export const changePassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      res.status(400).json({ error: 'Senha atual e nova senha são obrigatórias' });
      return;
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    // Verificar senha atual
    const validPassword = await bcrypt.compare(current_password, user.password_hash);
    if (!validPassword) {
      res.status(400).json({ error: 'Senha atual incorreta' });
      return;
    }

    // Atualizar senha
    const saltRounds = 10;
    user.password_hash = await bcrypt.hash(new_password, saltRounds);
    await user.save();

    res.json({ message: 'Senha alterada com sucesso' });
  } catch (error: any) {
    console.error('Erro ao alterar senha:', error);
    res.status(500).json({ error: 'Erro ao alterar senha', details: error.message });
  }
};

export const deactivateAccount = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    user.is_active = false;
    await user.save();

    res.json({ message: 'Conta desativada com sucesso' });
  } catch (error: any) {
    console.error('Erro ao desativar conta:', error);
    res.status(500).json({ error: 'Erro ao desativar conta', details: error.message });
  }
};