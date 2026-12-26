/** One error type for the whole app. UI code only ever has to handle `ApiError`, whatever HTTP client is underneath. */
export class ApiError extends Error {
  constructor(message: string, public status: number = 0) {
    super(message);
    this.name = 'ApiError';
  }
}
