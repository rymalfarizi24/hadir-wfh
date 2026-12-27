import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useAuth } from '../auth/useAuth'
import { CameraCapture } from '../components/CameraCapture'
import { PagePlaceholder } from '../components/PagePlaceholder'
import { cameraSupported } from '../lib/camera'
import { ApiError } from '../lib/api'
import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_BYTES,
  getTodayAttendance,
  submitAttendance,
  type AttendanceType,
  type TodayAttendance,
} from '../lib/attendance'

export function AttendancePage() {
  const { user } = useAuth()

  // HRD signs in to monitor; clocking in is an employee action.
  if (user?.role === 'HRD') {
    return (
      <PagePlaceholder
        title="Selamat datang"
        description="Gunakan menu Data karyawan dan Monitoring untuk mengelola absensi."
      />
    )
  }

  return <ClockInCard />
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
      setFormError('Foto harus berformat JPG atau PNG.')
      setPhoto(null)
      setPreview(null)
      return
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setFormError('Ukuran foto maksimal 5 MB.')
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
    if (!photo) {
      setFormError('Pilih atau ambil foto terlebih dahulu.')
      return
    }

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
      setSuccess(
        type === 'IN' ? 'Absen masuk tercatat.' : 'Absen pulang tercatat.',
      )
    } catch (error) {
      setFormError(errorMessage(error))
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
    return <p className="text-slate-500">Memuat status absensi…</p>
  }

  if (loadError) {
    return (
      <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        {loadError}{' '}
        <button type="button" onClick={() => void retry()} className="underline">
          Coba lagi
        </button>
      </div>
    )
  }

  const hasIn = Boolean(today?.checkIn)
  const hasOut = Boolean(today?.checkOut)
  const done = hasIn && hasOut

  return (
    <section>
      <h1 className="text-2xl font-semibold text-slate-900">Absensi hari ini</h1>
      <p className="mt-1 text-slate-600">
        {formatDate(today?.workDate ?? '')} · waktu dicatat oleh server (WIB)
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-medium text-slate-500">Status</h2>
          <dl className="mt-3 space-y-3">
            <StatusRow label="Absen masuk" entry={today?.checkIn ?? null} />
            <StatusRow label="Absen pulang" entry={today?.checkOut ?? null} />
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-medium text-slate-500">Foto bukti</h2>

          {preview ? (
            <img
              src={preview}
              alt="Pratinjau foto absensi"
              className="mt-3 max-h-64 w-full rounded-lg bg-slate-100 object-contain"
            />
          ) : (
            <div className="mt-3 flex h-40 items-center justify-center rounded-lg border border-dashed border-slate-300 text-sm text-slate-500">
              Belum ada foto dipilih
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {cameraSupported() ? (
              <>
                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Buka kamera
                </button>
                <label className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Pilih dari galeri
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={choosePhoto}
                    className="sr-only"
                  />
                </label>
              </>
            ) : (
              // No getUserMedia (insecure origin or old browser): let the
              // phone's own camera app take the photo instead.
              <label className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                Ambil / pilih foto
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png"
                  capture="environment"
                  onChange={choosePhoto}
                  className="sr-only"
                />
              </label>
            )}
            {photo && (
              <button
                type="button"
                onClick={resetPhoto}
                className="text-sm text-slate-500 underline"
              >
                Hapus foto
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            JPG atau PNG, maksimal 5 MB. Kamera langsung butuh HTTPS atau
            localhost.
          </p>

          {formError && (
            <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </p>
          )}
          {success && (
            <p role="status" className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {success}
            </p>
          )}

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => void submit('IN')}
              disabled={hasIn || submitting !== null || !photo}
              className="flex-1 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-40"
            >
              {submitting === 'IN' ? 'Menyimpan…' : 'Absen masuk'}
            </button>
            <button
              type="button"
              onClick={() => void submit('OUT')}
              disabled={!hasIn || hasOut || submitting !== null || !photo}
              className="flex-1 rounded-md border border-slate-900 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-40"
            >
              {submitting === 'OUT' ? 'Menyimpan…' : 'Absen pulang'}
            </button>
          </div>

          {done && (
            <p className="mt-3 text-sm text-slate-500">
              Absensi hari ini sudah lengkap.
            </p>
          )}
          {!hasIn && (
            <p className="mt-3 text-xs text-slate-500">
              Tombol absen pulang aktif setelah Anda absen masuk.
            </p>
          )}
        </div>
      </div>

      {cameraOpen && (
        <CameraCapture
          onCapture={(file) => {
            setCameraOpen(false)
            acceptPhoto(file)
          }}
          onClose={() => setCameraOpen(false)}
        />
      )}
    </section>
  )
}

function StatusRow({
  label,
  entry,
}: {
  label: string
  entry: { submittedAt: string } | null
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-slate-600">{label}</dt>
      <dd className={entry ? 'font-medium text-slate-900' : 'text-slate-400'}>
        {entry ? formatTime(entry.submittedAt) : 'Belum'}
      </dd>
    </div>
  )
}

function formatDate(key: string): string {
  if (!key) return ''
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${key}T00:00:00.000Z`))
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(iso))
}

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 400:
        return error.message
      case 409:
        return `${error.message}. Muat ulang halaman bila status belum berubah.`
      case 413:
        return 'Ukuran foto maksimal 5 MB.'
      case 415:
        return 'Foto harus berformat JPG atau PNG.'
      default:
        return error.message
    }
  }
  return 'Tidak bisa menghubungi server. Coba lagi.'
}
