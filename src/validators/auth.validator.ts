import Joi from 'joi';

export const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email inválido',
    'any.required': 'Email é obrigatório'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Senha deve ter no mínimo 6 caracteres',
    'any.required': 'Senha é obrigatória'
  }),
  user_type: Joi.string().valid('client', 'professional').required().messages({
    'any.only': 'Tipo de usuário deve ser "client" ou "professional"',
    'any.required': 'Tipo de usuário é obrigatório'
  }),
  full_name: Joi.string().min(3).required().messages({
    'string.min': 'Nome completo deve ter no mínimo 3 caracteres',
    'any.required': 'Nome completo é obrigatório'
  }),
  phone: Joi.string().min(10).required().messages({
    'string.min': 'Telefone deve ter no mínimo 10 caracteres',
    'any.required': 'Telefone é obrigatório'
  }),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email inválido',
    'any.required': 'Email é obrigatório'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Senha é obrigatória'
  }),
});