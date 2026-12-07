import Joi from 'joi'

export const addItemSchema = Joi.object({
  productId: Joi.number().integer().positive().required(),
  quantity: Joi.number().integer().min(1).default(1),
  termMonths: Joi.number().integer().positive().required()
})
