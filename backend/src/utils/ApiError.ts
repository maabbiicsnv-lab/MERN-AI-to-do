export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  static badRequest(msg = 'Bad request', details?: unknown) { return new ApiError(400, msg, details); }
  static notFound(msg = 'Resource not found') { return new ApiError(404, msg); }
  static internal(msg = 'Internal server error') { return new ApiError(500, msg); }
}
