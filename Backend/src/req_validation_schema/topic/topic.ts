import Joi from 'joi'
import { branch, class_level, subject } from '../common'

export const listTopicsSchema = Joi.object().keys({
  class_level,
  subject,
  branch,
})
