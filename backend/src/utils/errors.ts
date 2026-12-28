export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message)
  }
}

export const notFound = (what = 'Resource') => new HttpError(404, `${what} not found.`)
export const conflict = (message: string) => new HttpError(409, message)
export const forbidden = (message = "You don't have permission to do this.") => new HttpError(403, message)
