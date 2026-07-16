/**
 * Custom error class carrying an HTTP status code.
 * Thrown from controllers/middleware, caught by errorHandler.js.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // distinguishes expected errors from bugs
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
