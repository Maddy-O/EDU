import Joi from 'joi'

const username = Joi.string()
  .min(3)
  .max(20)
  .pattern(/^[a-z0-9_]+$/)
  .messages({
    'string.base': `username must be a string`,
    'string.min': `username must be at least 3 characters`,
    'string.max': `username must be at most 20 characters`,
    'string.pattern.base': `username may only contain lowercase letters, numbers and underscore`,
  })

const classLevel = Joi.number()
  .valid(9, 10)
  .messages({
    'number.base': `class must be a number`,
    'any.only': `class must be 9 or 10`,
  })

const schoolName = Joi.string()
  .trim()
  .max(120)
  .messages({
    'string.base': `school_name must be a string`,
  })

const city = Joi.string()
  .trim()
  .max(80)
  .messages({
    'string.base': `city must be a string`,
  })

export const updateProfileSchema = Joi.object()
  .keys({
    name: Joi.string()
      .trim()
      .min(2)
      .max(80)
      .messages({
        'string.base': `name must be a string`,
        'string.min': `name must be at least 2 characters`,
      }),
    username,
    class: classLevel,
    school_name: schoolName,
    city,
    phone: Joi.string()
      .trim()
      .pattern(/^\+?[0-9]{7,15}$/)
      .messages({
        'string.base': `phone must be a string`,
        'string.pattern.base': `phone must be a valid phone number`,
      }),
  })
  .min(1)
  .messages({
    'object.min': `at least one field must be provided`,
  })

export const completeProfileSchema = Joi.object().keys({
  username: username.required().messages({
    'any.required': `username is a required field`,
  }),
  class: classLevel.required().messages({
    'any.required': `class is a required field`,
  }),
  school_name: schoolName.required().messages({
    'any.required': `school_name is a required field`,
  }),
  city: city.required().messages({
    'any.required': `city is a required field`,
  }),
})
