import Joi from 'joi'

export const startTestSchema = Joi.object().keys({
  subject: Joi.string()
    .valid('math', 'science')
    .default('math')
    .messages({ 'any.only': `subject must be math or science` }),
  class_level: Joi.number().valid(9, 10).default(10),
  num_questions: Joi.number()
    .integer()
    .min(5)
    .max(250)
    .default(30)
    .messages({
      'number.min': `num_questions must be at least 5`,
      'number.max': `num_questions must be at most 250`,
    }),
  // When provided, the server loads data/mock_blueprints/<id>.json and
  // uses it instead of the default CBSE-Math blueprint path. The
  // blueprint dictates section filters, difficulty mix, and (if set)
  // status_filter so JEE/NEET papers pull only competitive-tier Q.
  blueprint_id: Joi.string().pattern(/^[a-z0-9_\-]+$/).optional(),
})

export const submitTestSchema = Joi.object().keys({
  answers: Joi.array()
    .items(
      Joi.object().keys({
        template_id: Joi.string().required(),
        selected_label: Joi.string()
          .uppercase()
          .valid('A', 'B', 'C', 'D')
          .required(),
      }),
    )
    .min(1)
    .required()
    .messages({ 'array.min': `answers cannot be empty` }),
})
