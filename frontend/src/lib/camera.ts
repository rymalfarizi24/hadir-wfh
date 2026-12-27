/**
 * Whether an in-page camera can be offered: getUserMedia exists and the page
 * is a secure context (HTTPS or http://localhost).
 */
export function cameraSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    window.isSecureContext
  )
}
