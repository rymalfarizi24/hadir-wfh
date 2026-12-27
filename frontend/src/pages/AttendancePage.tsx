import {
  Camera,
  Check,
  Images,
  LoaderCircle,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../auth/useAuth'
import { CameraCapture } from '../components/CameraCapture'
import { EmptyState, FormError, FormSuccess } from '../components/Feedback'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_BYTES,
  getTodayAttendance,
  submitAttendance,
  type AttendanceEntry,
  type AttendanceType,
  type TodayAttendance,
} from '../lib/attendance'
import { cameraSupported } from '../lib/camera'
import { isSessionExpired, userMessage } from '../lib/errors'
import { toastFailure } from '../lib/feedback'
import { formatDateKey, formatWibTime } from '../lib/format'

export function AttendancePage() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="space-y-5 md:space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Halo, {user.name}</p>
        <h1 className="text-xl font-semibold sm:text-2xl">Absensi hari ini</h1>
      </div>
      <ClockInCard />
    </div>
  )
}

function ClockInCard() {
  const [today, setToday] = useState<TodayAttendance | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState<AttendanceType | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let cancelled = false

    getTodayAttendance()
      .then((attendance) => {
        if (!cancelled) {
          setToday(attendance)
          setLoadError(null)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(errorMessage(error))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Revoke the object URL when a new photo replaces it or the card goes away.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null

    if (!file) {
      setPhoto(null)
      setPreview(null)
      return
    }

    acceptPhoto(file)
  }

  /** One place for the client-side checks, shared by picker and camera. */
  function acceptPhoto(file: File) {
    setFormError(null)
    setSuccess(null)

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      const message = 'Foto harus berformat JPG atau PNG.'
      setFormError(message)
      toastFailure('Foto tidak valid', message, undefined)
      setPhoto(null)
      setPreview(null)
      return
    }

    if (file.size > MAX_PHOTO_BYTES) {
      const message = 'Ukuran foto maksimal 5 MB.'
      setFormError(message)
      toastFailure('Foto terlalu besar', message, undefined)
      setPhoto(null)
      setPreview(null)
      return
    }

    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  function resetPhoto() {
    setPhoto(null)
    setPreview(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  async function submit(type: AttendanceType) {
    // The buttons are disabled while `submitting` is set; this is a second guard.
    if (submitting !== null) return

    if (!photo) {
      const message = 'Pilih atau ambil foto terlebih dahulu.'
      setFormError(message)
      toastFailure('Foto belum dipilih', message, undefined)
      return
    }

    const action = type === 'IN' ? 'Absen masuk' : 'Absen pulang'
    const pending = toast.loading(
      type === 'IN' ? 'Mengunggah foto absen masuk…' : 'Mengunggah foto absen pulang…',
    )

    setSubmitting(type)
    setFormError(null)
    setSuccess(null)

    try {
      const created = await submitAttendance(type, photo)
      // Update from the response; no refetch needed.
      setToday((current) =>
        current
          ? {
              ...current,
              checkIn: type === 'IN' ? created : current.checkIn,
              checkOut: type === 'OUT' ? created : current.checkOut,
            }
          : current,
      )
      resetPhoto()

      const message =
        type === 'IN' ? 'Absen masuk tercatat.' : 'Absen pulang tercatat.'
      setSuccess(message)
      toast.success(`${action} berhasil`, {
        id: pending,
        description: `${message} Waktu dicatat server (WIB).`,
      })
    } catch (error) {
      // A 401 mid-upload is handled once, by the auth provider.
      if (isSessionExpired(error)) {
        toast.dismiss(pending)
        setFormError(null)
        return
      }

      const message = userMessage(error, 'Tidak bisa mengirim absen. Coba lagi.')
      setFormError(message)
      toast.error(`${action} gagal`, { id: pending, description: message })
    } finally {
      setSubmitting(null)
    }
  }

  async function retry() {
    setLoading(true)
    try {
      setToday(await getTodayAttendance())
      setLoadError(null)
    } catch (error) {
      setLoadError(errorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-[var(--radius-card)] border border-border bg-background py-12 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" />
        Memuat status absensi…
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="space-y-3">
        <FormError>{loadError}</FormError>
        <Button variant="secondary" onClick={() => void retry()}>
          Coba lagi
        </Button>
      </div>
    )
  }

  const hasIn = Boolean(today?.checkIn)
  const hasOut = Boolean(today?.checkOut)
  const done = hasIn && hasOut
  const canTakePhoto = !done && !submitting

  return (
    <>
      <Card>
        <CardHeader className="gap-2">
          <div className="min-w-0">
            <CardTitle>Status hari ini</CardTitle>
            <CardDescription>{formatDateKey(today?.workDate ?? '')} · waktu dicatat server (WIB)</CardDescription>
          </div>
          {done ? (
            <Badge variant="success">
              <Check />
              Lengkap
            </Badge>
          ) : hasIn ? (
            <Badge variant="warning">Belum pulang</Badge>
          ) : (
            <Badge variant="neutral">Belum absen</Badge>
          )}
        </CardHeader>

        <CardContent className="space-y-3 pt-4 sm:space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <StatusRow label="Absen masuk" entry={today?.checkIn ?? null} />
            <StatusRow label="Absen pulang" entry={today?.checkOut ?? null} />
          </div>

          {!done && (
            <div className="space-y-3 rounded-lg border border-border p-3 sm:p-4">
              {preview ? (
                <div className="relative">
                  <img
                    src={preview}
                    alt="Pratinjau foto absensi"
                    className="max-h-56 w-full rounded-lg bg-muted object-contain sm:max-h-72 md:max-h-80"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    aria-label="Hapus foto"
                    onClick={resetPhoto}
                    className="absolute top-2 right-2 border-none bg-background/90 backdrop-blur"
                  >
                    <X />
                  </Button>
                </div>
              ) : (
                <EmptyState className="py-6">
                  <Camera className="mx-auto mb-2 size-6" aria-hidden="true" />
                  Belum ada foto dipilih
                </EmptyState>
              )}

              <div className="grid gap-2 sm:flex sm:flex-wrap">
                {cameraSupported() && (
                  <Button
                    type="button"
                    variant="secondary"
                    className="sm:flex-1"
                    disabled={!canTakePhoto}
                    onClick={() => setCameraOpen(true)}
                  >
                    <Camera />
                    Ambil foto
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  className="sm:flex-1"
                  disabled={!canTakePhoto}
                  onClick={() => fileInput.current?.click()}
                >
                  <Images />
                  Galeri
                </Button>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png"
                  capture={cameraSupported() ? undefined : 'environment'}
                  onChange={choosePhoto}
                  disabled={!canTakePhoto}
                  className="sr-only"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                JPG atau PNG, maksimal 5 MB.
              </p>
            </div>
          )}

          {formError && <FormError>{formError}</FormError>}
          {success && <FormSuccess>{success}</FormSuccess>}

          {/* Two wide buttons side by side, stacked on very narrow phones. */}
          <div className="grid gap-3 pt-1 min-[380px]:grid-cols-2">
            <Button
              size="lg"
              onClick={() => void submit('IN')}
              disabled={hasIn || submitting !== null || !photo}
            >
              {submitting === 'IN' && <LoaderCircle className="animate-spin" />}
              Absen masuk
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => void submit('OUT')}
              disabled={!hasIn || hasOut || submitting !== null || !photo}
            >
              {submitting === 'OUT' && (
                <LoaderCircle className="animate-spin" />
              )}
              Absen pulang
            </Button>
          </div>

          {done ? (
            <p className="text-center text-sm text-primary">
              Absensi hari ini sudah lengkap.
            </p>
          ) : (
            <p className="text-center text-xs text-muted-foreground">
              {hasIn
                ? 'Ambil foto, lalu tekan Absen pulang.'
                : 'Absen pulang aktif setelah Anda absen masuk.'}
            </p>
          )}
        </CardContent>
      </Card>

      {cameraOpen && (
        <CameraCapture
          onCapture={(file) => {
            setCameraOpen(false)
            acceptPhoto(file)
          }}
          onClose={() => setCameraOpen(false)}
        />
      )}
    </>
  )
}

function StatusRow({
  label,
  entry,
}: {
  label: string
  entry: AttendanceEntry | null
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span
        className={
          entry
            ? 'text-sm font-semibold tabular-nums'
            : 'text-sm text-muted-foreground'
        }
      >
        {entry ? `${formatWibTime(entry.submittedAt)} WIB` : 'Belum'}
      </span>
    </div>
  )
}

function errorMessage(error: unknown): string {
  return userMessage(error, 'Tidak bisa menghubungi server. Coba lagi.')
}
