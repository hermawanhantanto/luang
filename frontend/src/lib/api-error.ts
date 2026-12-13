/** Error thrown when an API call fails or returns an error envelope. */
export class ApiError extends Error {
  readonly status: number;
  readonly isNetworkError: boolean;

  constructor(message: string, status: number, isNetworkError = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }

  /** Whether the server rejected the request due to invalid or expired credentials. */
  get isUnauthorized(): boolean {
    const unauthorized = this.status === 401;
    return unauthorized;
  }

  /** Whether the server rejected the request due to a conflict (e.g. duplicate email). */
  get isConflict(): boolean {
    const conflict = this.status === 409;
    return conflict;
  }
}
