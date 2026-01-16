import Joi from 'joi';

export const createServiceRequestSchema = Joi.object({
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
  address: Joi.string().required().messages({
    'any.required': 'Endereço é obrigatório'
  }),
  city: Joi.string().required().messages({
    'any.required': 'Cidade é obrigatória'
  }),
  state: Joi.string().required().messages({
    'any.required': 'Estado é obrigatório'
  }),
  postal_code: Joi.string().required().messages({
    'any.required': 'CEP é obrigatório'
  }),
  latitude: Joi.number().min(-90).max(90).required().messages({
    'number.min': 'Latitude inválida',
    'number.max': 'Latitude inválida',
    'any.required': 'Latitude é obrigatória'
  }),
  longitude: Joi.number().min(-180).max(180).required().messages({
    'number.min': 'Longitude inválida',
    'number.max': 'Longitude inválida',
    'any.required': 'Longitude é obrigatória'
  }),
  budget: Joi.number().min(0),
});

export const updateServiceRequestSchema = Joi.object({
  status: Joi.string().valid('pending', 'accepted', 'in_progress', 'completed', 'cancelled'),
  budget: Joi.number().min(0),
}).min(1);