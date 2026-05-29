import { ERROR_CODES } from './enums'

// Reusable {message, code} payloads returned directly from guard middleware.
export class ErrorConstant {
  static INVALID_REQUEST = { message: 'Invalid Request', code: ERROR_CODES.INVALID_REQUEST, data: null }
  static UNAUTHORIZED = { message: 'Unauthorized', code: ERROR_CODES.UNAUTHORIZED, data: null }
  static TOKEN_REQUIRED = { message: 'Authorization token required', code: ERROR_CODES.REQUIRED, data: null }
  static USER_NOT_FOUND = { message: 'User Not Found', code: ERROR_CODES.NOT_FOUND, data: null }
}
