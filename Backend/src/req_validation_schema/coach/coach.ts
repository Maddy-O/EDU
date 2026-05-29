import Joi from 'joi'

export const coachSchema = Joi.object().keys({
  template_id: Joi.string()
    .required()
    .messages({
      'string.base': `template_id must be a string`,
      'any.required': `template_id is a required field`,
    }),
  selected_label: Joi.string()
    .uppercase()
    .valid('A', 'B', 'C', 'D')
    .optional()
    .messages({
      'any.only': `selected_label must be A, B, C or D`,
    }),
})
