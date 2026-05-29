import Joi from 'joi'
import { DifficultyBucket, PracticeMode } from '@src/constants'

export const listQuestionsSchema = Joi.object().keys({
  topic_id: Joi.string()
    .required()
    .messages({
      'string.base': `topic_id must be a string`,
      'any.required': `topic_id is a required field`,
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .default(10)
    .messages({
      'number.base': `limit must be a number`,
      'number.min': `limit must be at least 1`,
      'number.max': `limit must be at most 50`,
    }),
  difficulty: Joi.string()
    .valid(...Object.values(DifficultyBucket))
    .messages({
      'any.only': `difficulty must be EASY, MEDIUM or HARD`,
    }),
  mode: Joi.string()
    .valid(...Object.values(PracticeMode))
    .default(PracticeMode.FOUNDATION)
    .messages({
      'any.only': `mode must be foundation or competitive`,
    }),
})

export const getQuestionByIdSchema = Joi.object().keys({
  id: Joi.string()
    .required()
    .messages({
      'string.base': `id must be a string`,
      'any.required': `id is a required field`,
    }),
})
