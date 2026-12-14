export type ErrorDetail = { field?: string; message: string };

/** Domain/HTTP error that is safe to expose to API clients. */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: ErrorDetail[],
    public readonly headers?: Record<string, string>,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = (message = "Resource not found") => new AppError(404, "NOT_FOUND", message);

export const unauthorized = (message = "Missing or invalid API key") =>
  new AppError(401, "UNAUTHORIZED", message, undefined, { "WWW-Authenticate": 'ApiKey realm="vyantric-admin"' });

export const validationError = (details: ErrorDetail[], message = "Validation failed") =>
  new AppError(400, "VALIDATION_ERROR", message, details);

export const tooManyRequests = (retryAfterSeconds: number) =>
  new AppError(429, "RATE_LIMITED", "Too many requests. Please try again later.", undefined, {
    "Retry-After": String(retryAfterSeconds),
  });
