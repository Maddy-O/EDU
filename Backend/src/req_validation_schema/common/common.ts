import Joi from 'joi'

export const class_level = Joi.number()
  .valid(9, 10)
  .required()
  .messages({
    'number.base': `class must be a number`,
    'any.only': `class must be 9 or 10`,
    'any.required': `class is a required field`,
  })

export const subject = Joi.string()
  .valid('math', 'science')
  .required()
  .messages({
    'string.base': `subject must be a string`,
    'any.only': `subject must be math or science`,
    'any.required': `subject is a required field`,
  })

export const branch = Joi.string()
  .valid('physics', 'chemistry', 'biology')
  .messages({
    'string.base': `branch must be a string`,
    'any.only': `branch must be physics, chemistry or biology`,
  })
