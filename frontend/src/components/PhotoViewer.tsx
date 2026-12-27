import { Modal } from './Modal'

/**
 * The photo endpoint needs the session cookie; a plain <img> sends it on the
 * same origin. A cache-busting query keeps a stale image from being reused.
 */
export function PhotoViewer({
  src,
  title,
  onClose,
}: {
  src: string
  title: string
  onClose: () => void
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <img
        src={src}
        alt={title}
        className="max-h-[70vh] w-full rounded-lg bg-slate-100 object-contain"
      />
    </Modal>
  )
}
