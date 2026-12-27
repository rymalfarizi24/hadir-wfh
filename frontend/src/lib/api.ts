export interface ApiErrorBody {
  statusCode: number
  message: string | string[]
  error?: string
  errorCode?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly errorCode?: string

  constructor(status: number, message: string, errorCode?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errorCode = errorCode
  }
}

/**
 * JSON request to the API. Always sends cookies (the JWT lives in an
 * httpOnly cookie); CSRF protection trusts only the app's own origin, which
 * the dev server proxy preserves.
 */
export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers)

  if (init.body !== undefined && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`/api${path}`, {
    ...init,
    headers,
    credentials: 'include',
  })

  if (response.status === 204) {
    return undefined as T
  }

  const body = (await response.json().catch(() => null)) as
    | ApiErrorBody
    | T
    | null

  if (!response.ok) {
    const error = body as ApiErrorBody | null
    const message = error
      ? Array.isArray(error.message)
        ? error.message.join(', ')
        : error.message
      : `Request failed with status ${response.status}`


    throw new ApiError(response.status, message, error?.errorCode)
  }

  return body as T
}
