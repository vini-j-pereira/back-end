// src/validators/professional.validator.ts
import Joi from 'joi';

export const createProfessionalSchema = Joi.object({
  document_type: Joi.string().valid('cpf', 'cnpj').required().messages({
    'any.only': 'Tipo de documento deve ser "cpf" ou "cnpj"',
    'any.required': 'Tipo de documento é obrigatório'
  }),
  document_number: Joi.string().required().messages({
    'any.required': 'Número do documento é obrigatório'
  }),
  business_name: Joi.string().allow('', null),
  service_radius: Joi.number().min(1).max(100).default(10),
  experience_years: Joi.number().min(0),
  about: Joi.string().allow('', null),
  latitude: Joi.number().min(-90).max(90),
  longitude: Joi.number().min(-180).max(180),
});

export const updateProfessionalSchema = Joi.object({
  document_type: Joi.string().valid('cpf', 'cnpj'),
  document_number: Joi.string(),
  business_name: Joi.string().allow('', null),
  service_radius: Joi.number().min(1).max(100),
  experience_years: Joi.number().min(0),
  about: Joi.string().allow('', null),
  latitude: Joi.number().min(-90).max(90),
  longitude: Joi.number().min(-180).max(180),
}).min(1);

export const updateRequestStatusSchema = Joi.object({
  status: Joi.string().valid('in_progress', 'completed', 'cancelled').required()
});