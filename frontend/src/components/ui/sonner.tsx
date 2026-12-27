import { Toaster as Sonner, type ToasterProps } from 'sonner'

/**
 * One toast stack for the whole app: top-right on desktop, top-centre on
 * phones (see the `[data-sonner-toaster]` rule in index.css).
 */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="top-right"
      richColors
      closeButton
      offset={{ top: 16, right: 16, left: 16, bottom: 16 }}
      toastOptions={{
        classNames: {
          toast: 'font-sans',
        },
      }}
      {...props}
    />
  )
}
