import { ApiError } from './api'

/**
 * The API's reasons that mean something to a person, in the language the UI
 * speaks. Anything else is technical detail and never reaches the screen.
 */
const REASONS: Record<string, string> = {
  'Invalid email or password': 'Email atau password salah, atau akun tidak aktif.',
  'NIK is already in use': 'NIK sudah dipakai karyawan lain.',
  'email is already in use': 'Email sudah dipakai karyawan lain.',
  'Employee not found': 'Karyawan tidak ditemukan.',
  'At least one active HRD account must remain':
    'Minimal satu akun HRD aktif harus tersisa.',
  'You have already clocked in today': 'Anda sudah absen masuk hari ini.',
  'You have already clocked out today': 'Anda sudah absen pulang hari ini.',
  'Clock in before clocking out': 'Absen masuk dulu sebelum absen pulang.',
  'Photo is required': 'Foto wajib diunggah.',
  'Photo must be at most 5 MB': 'Ukuran foto maksimal 5 MB.',
  'Photo must be a JPG or PNG image': 'Foto harus berformat JPG atau PNG.',
  'File too large': 'Ukuran foto maksimal 5 MB.',
  'Attendance not found': 'Data absensi tidak ditemukan.',
  'Photo not found': 'Foto tidak ditemukan.',
  'You cannot view this photo': 'Anda tidak bisa membuka foto ini.',
  'Nothing to update': 'Tidak ada data yang diubah.',
  '`from` must not be after `to`':
    'Tanggal awal tidak boleh setelah tanggal akhir.',
}

/**
 * The session has ended (401): the auth provider already redirects and shows
 * one toast, so callers must not add a second one.
 */
export function isSessionExpired(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

/**
 * Copy meant for a user. The API's clear reason is translated when known;
 * validation lists and unexpected failures get a plain Indonesian fallback.
 */
export function userMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiError)) return fallback

  if (REASONS[error.message]) return REASONS[error.message]

  if (error.validation) return 'Periksa kembali data yang diisi.'

  switch (error.status) {
    case 429:
      return 'Terlalu banyak percobaan. Coba lagi beberapa saat.'
    case 403:
      return 'Anda tidak punya akses untuk tindakan ini.'
  }

  return fallback
}
