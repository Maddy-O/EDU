import { Request } from 'express'

// Express Request augmented with auth context set by the `auth` middleware.
export interface ApiRequest extends Request {
  id: string
  userType: string
}
