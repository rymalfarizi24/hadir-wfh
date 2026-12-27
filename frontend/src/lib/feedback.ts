import { toast } from 'sonner'
import { isSessionExpired } from './errors'

/**
 * The one place action results become toasts. A 401 late in a session is the
 * auth provider's business (one toast + redirect), so it is skipped here.
 */
export function toastSuccess(title: string, description?: string): void {
  toast.success(title, { description })
}

export function toastFailure(
  title: string,
  description: string | undefined,
  error?: unknown,
): void {
  if (isSessionExpired(error)) return

  toast.error(title, { description })
}
