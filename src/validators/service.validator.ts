import Joi from 'joi';

export const createServiceSchema = Joi.object({
  category_id: Joi.string().uuid().required().messages({
    'string.guid': 'ID da categoria deve ser um UUID válido',
    'any.required': 'ID da categoria é obrigatório'
  }),
  title: Joi.string().min(3).max(100).required().messages({
    'string.min': 'Título deve ter no mínimo 3 caracteres',
    'string.max': 'Título deve ter no máximo 100 caracteres',
    'any.required': 'Título é obrigatório'
  }),
  description: Joi.string().min(10).required().messages({
    'string.min': 'Descrição deve ter no mínimo 10 caracteres',
    'any.required': 'Descrição é obrigatória'
  }),
  price: Joi.number().min(0).required().messages({
    'number.min': 'Preço deve ser maior ou igual a 0',
    'any.required': 'Preço é obrigatório'
  }),
  price_type: Joi.string().valid('hourly', 'fixed', 'daily').required().messages({
    'any.only': 'Tipo de preço deve ser "hourly", "fixed" ou "daily"',
    'any.required': 'Tipo de preço é obrigatório'
  }),
  duration: Joi.number().min(1),
  is_available: Joi.boolean().default(true),
});

export const updateServiceSchema = Joi.object({
  title: Joi.string().min(3).max(100),
  description: Joi.string().min(10),
  price: Joi.number().min(0),
  price_type: Joi.string().valid('hourly', 'fixed', 'daily'),
  duration: Joi.number().min(1),
  is_available: Joi.boolean(),
}).min(1);