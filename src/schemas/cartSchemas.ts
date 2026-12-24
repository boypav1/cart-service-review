import Joi from 'joi'

export const addItemSchema = Joi.object({
  productId: Joi.number().integer().positive().required(),
  quantity: Joi.number().integer().min(1).default(1),
  termMonths: Joi.number().integer().positive().required()
})

export const updateItemSchema = Joi.object({
  quantity: Joi.number().integer().min(1),
  termMonths: Joi.number().integer().positive()
})

const bulkItemSchema = updateItemSchema.keys({ id: Joi.number().integer().positive().required() })

export const bulkUpdateSchema = Joi.object({
  items: Joi.array().items(bulkItemSchema).min(1).required()
})
