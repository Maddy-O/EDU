import Joi from 'joi'
import { LeaderboardFilter, PracticeMode } from '@src/constants'
import { subject } from '../common'

export const practiceSetsSchema = Joi.object().keys({
  topic_id: Joi.string().required().messages({
    'any.required': `topic_id is a required field`,
  }),
  mode: Joi.string()
    .valid(...Object.values(PracticeMode))
    .default(PracticeMode.FOUNDATION)
    .messages({
      'any.only': `mode must be foundation or competitive`,
    }),
})

export const practiceChaptersSchema = Joi.object().keys({
  subject,
})

export const practiceTopicsSchema = Joi.object().keys({
  subject,
  chapter: Joi.string()
    .trim()
    .required()
    .messages({
      'string.base': `chapter must be a string`,
      'any.required': `chapter is a required field`,
    }),
})

export const practiceQuestionsSchema = Joi.object().keys({
  topic_id: Joi.string()
    .required()
    .messages({
      'string.base': `topic_id must be a string`,
      'any.required': `topic_id is a required field`,
    }),
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.base': `page must be a number`,
      'number.min': `page must be at least 1`,
    }),
  page_size: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .default(20)
    .messages({
      'number.base': `page_size must be a number`,
      'number.min': `page_size must be at least 1`,
      'number.max': `page_size must be at most 50`,
    }),
  mode: Joi.string()
    .valid(...Object.values(PracticeMode))
    .default(PracticeMode.FOUNDATION)
    .messages({
      'any.only': `mode must be foundation or competitive`,
    }),
  set_index: Joi.number()
    .integer()
    .min(1)
    .optional()
    .messages({
      'number.base': `set_index must be a number`,
      'number.min': `set_index must be at least 1`,
    }),
})

export const practiceSubmitSchema = Joi.object().keys({
  topic_id: Joi.string().required().messages({
    'any.required': `topic_id is a required field`,
  }),
  mode: Joi.string()
    .valid(...Object.values(PracticeMode))
    .required()
    .messages({
      'any.only': `mode must be foundation or competitive`,
      'any.required': `mode is a required field`,
    }),
  answers: Joi.array()
    .items(
      Joi.object().keys({
        question_id: Joi.string().required().messages({
          'any.required': `question_id is a required field`,
        }),
        selected_option_id: Joi.string()
          .valid('A', 'B', 'C', 'D')
          .required()
          .messages({
            'any.only': `selected_option_id must be A, B, C or D`,
            'any.required': `selected_option_id is a required field`,
          }),
      }),
    )
    .min(1)
    .max(50)
    .required()
    .messages({
      'array.min': `answers must contain at least 1 entry`,
      'array.max': `answers must contain at most 50 entries`,
      'any.required': `answers is a required field`,
    }),
  set_index: Joi.number()
    .integer()
    .min(1)
    .optional()
    .messages({
      'number.base': `set_index must be a number`,
      'number.min': `set_index must be at least 1`,
    }),
})


export const leaderboardSchema = Joi.object().keys({
  class: Joi.number()
    .valid(9, 10)
    .required()
    .messages({
      'number.base': `class must be a number`,
      'any.only': `class must be 9 or 10`,
      'any.required': `class is a required field`,
    }),
  filter: Joi.string()
    .valid(...Object.values(LeaderboardFilter))
    .required()
    .messages({
      'any.only': `filter must be national, city or school`,
      'any.required': `filter is a required field`,
    }),
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.min': `page must be at least 1`,
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(20)
    .messages({
      'number.min': `limit must be at least 1`,
      'number.max': `limit must be at most 100`,
    }),
})
