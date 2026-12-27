export interface ApiErrorBody {
  statusCode: number
  message: string | string[]
  error?: string
  errorCode?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly errorCode?: string
  /** The API answered with a list of validation issues (technical wording). */
  readonly validation: boolean

  constructor(
    status: number,
    message: string,
    errorCode?: string,
    validation = false,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errorCode = errorCode
    this.validation = validation
  }
}

/**
 * Called once per expired session, wherever it is first noticed. The auth
 * provider points this at a single redirect + toast.
 */
let sessionExpiredHandler: (() => void) | null = null

export function setSessionExpiredHandler(handler: (() => void) | null): void {
  sessionExpiredHandler = handler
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

  // `/auth/me` answering 401 is how a signed-out visitor is detected, and
  // `/auth/login` (public) or `/auth/logout` (clears the cookie) must not
  // bounce: only the protected area treats a 401 as an expired session.
  if (
    response.status === 401 &&
    !path.startsWith('/auth/me') &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/logout')
  ) {
    sessionExpiredHandler?.()
  }

  if (response.status === 204) {
    return undefined as T
  }

  const body = (await response.json().catch(() => null)) as
    | ApiErrorBody
    | T
    | null

  if (!response.ok) {
    const error = body as ApiErrorBody | null
    const validation = Array.isArray(error?.message)
    const message = error
      ? typeof error.message === 'string'
        ? error.message
        : error.message.join(', ')
      : `Request failed with status ${response.status}`

    throw new ApiError(response.status, message, error?.errorCode, validation)
  }

  return body as T
}
