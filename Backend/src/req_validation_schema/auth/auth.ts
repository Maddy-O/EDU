import Joi from 'joi'

const email = Joi.string()
  .email({ tlds: false })
  .lowercase()
  .required()
  .messages({
    'string.base': `email must be a string`,
    'string.email': `email must be a valid email address`,
    'any.required': `email is a required field`,
  })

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

export const signupSchema = Joi.object().keys({
  name: Joi.string()
    .trim()
    .min(2)
    .max(80)
    .required()
    .messages({
      'string.base': `name must be a string`,
      'string.min': `name must be at least 2 characters`,
      'any.required': `name is a required field`,
    }),
  username: username.required().messages({
    'any.required': `username is a required field`,
  }),
  email,
  password: Joi.string()
    .min(6)
    .max(128)
    .required()
    .messages({
      'string.base': `password must be a string`,
      'string.min': `password must be at least 6 characters`,
      'any.required': `password is a required field`,
    }),
  class: classLevel.required().messages({
    'any.required': `class is a required field`,
  }),
  school_name: Joi.string()
    .trim()
    .max(120)
    .required()
    .messages({
      'string.base': `school_name must be a string`,
      'any.required': `school_name is a required field`,
    }),
  city: Joi.string()
    .trim()
    .max(80)
    .required()
    .messages({
      'string.base': `city must be a string`,
      'any.required': `city is a required field`,
    }),
})

export const loginSchema = Joi.object().keys({
  email,
  password: Joi.string().required().messages({
    'any.required': `password is a required field`,
  }),
})

export const refreshSchema = Joi.object().keys({
  refresh_token: Joi.string().required().messages({
    'any.required': `refresh_token is a required field`,
  }),
})

export const verifyOtpSchema = Joi.object().keys({
  email,
  otp: Joi.string()
    .length(6)
    .pattern(/^[0-9]+$/)
    .required()
    .messages({
      'string.length': `otp must be 6 digits`,
      'string.pattern.base': `otp must contain only digits`,
      'any.required': `otp is a required field`,
    }),
})

export const resendOtpSchema = Joi.object().keys({ email })

export const checkUsernameSchema = Joi.object().keys({
  username: username.required().messages({
    'any.required': `username is a required field`,
  }),
})

export const googleAuthSchema = Joi.object().keys({
  id_token: Joi.string().required().messages({
    'any.required': `id_token is a required field`,
  }),
})

export const forgotPasswordSchema = Joi.object().keys({ email })

export const resetPasswordSchema = Joi.object().keys({
  token: Joi.string().required().messages({
    'any.required': `token is a required field`,
  }),
  password: Joi.string()
    .min(6)
    .max(128)
    .required()
    .messages({
      'string.base': `password must be a string`,
      'string.min': `password must be at least 6 characters`,
      'any.required': `password is a required field`,
    }),
})
