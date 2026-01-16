import Joi from 'joi';

export const updateProfileSchema = Joi.object({
  full_name: Joi.string().min(3),
  phone: Joi.string().min(10),
  address: Joi.string(),
  city: Joi.string(),
  state: Joi.string(),
  postal_code: Joi.string(),
}).min(1).messages({
  'object.min': 'Pelo menos um campo deve ser fornecido para atualização'
});