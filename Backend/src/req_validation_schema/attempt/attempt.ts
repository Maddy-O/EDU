import Joi from 'joi'

export const submitAttemptSchema = Joi.object().keys({
  template_id: Joi.string()
    .required()
    .messages({
      'string.base': `template_id must be a string`,
      'any.required': `template_id is a required field`,
    }),
  selected_label: Joi.string()
    .uppercase()
    .valid('A', 'B', 'C', 'D')
    .required()
    .messages({
      'any.only': `selected_label must be A, B, C or D`,
      'any.required': `selected_label is a required field`,
    }),
  time_taken_s: Joi.number().min(0).max(36000).default(0).messages({
    'number.base': `time_taken_s must be a number`,
  }),
  session_id: Joi.string().max(120).optional(),
})
