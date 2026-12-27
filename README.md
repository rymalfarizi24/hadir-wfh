# HadirWFH

Aplikasi absensi karyawan WFH (bukti foto) dan monitoring absensi untuk Admin HRD.
Spesifikasi lengkap ada di [`docs/spesifikasi.md`](docs/spesifikasi.md); aturan kontribusi ada di [`AGENTS.md`](AGENTS.md).

Status: **semua fitur Tahap 1–4 selesai** (F01–F08). Pengujian menyeluruh, deploy,
dan dokumentasi akhir ada di Tahap 5.

## Fitur yang sudah berjalan

| Fitur | Peran | Keterangan |
| --- | --- | --- |
| Login dan logout | Semua | JWT di cookie httpOnly, diarahkan sesuai peran |
| Dashboard | HRD | Hadir, belum absen, sudah pulang, persentase, daftar belum absen (hari ini WIB) |
| Daftar karyawan | HRD | Tabel, pencarian nama/NIK, status aktif |
| Tambah karyawan | HRD | Password awal minimal 8 karakter, role selalu EMPLOYEE |
| Ubah karyawan | HRD | Ubah data, reset password, nonaktifkan/aktifkan |
| Absen masuk dan pulang | Karyawan | Kamera langsung atau galeri, satu kali masing-masing per hari (WIB) |
| Riwayat absensi | Karyawan | Daftar per hari dengan foto sendiri |
| Monitoring absensi | HRD | Filter tanggal & karyawan, ringkasan, pratinjau foto (lihat saja) |

Tampilan memakai Tailwind CSS dengan komponen gaya shadcn/ui, font Inter, aksen hijau
`#1A9F74`, dan ikon lucide-react. HRD memakai sidebar (Dashboard, Data Karyawan,
Monitoring Absensi) dengan jam WIB di header; karyawan memakai tata letak satu kolom
dengan navigasi bawah agar nyaman di ponsel. Semua angka dashboard berasal dari
`GET /api/monitoring/dashboard` dan hanya menghitung karyawan aktif (akun HRD tidak
termasuk).

Karyawan tidak pernah dihapus, hanya dinonaktifkan. Akun yang dinonaktifkan langsung
kehilangan akses (sesi dicek ulang di setiap request) dan tidak bisa login. HRD
terakhir yang aktif tidak bisa dinonaktifkan.

### Aturan absensi

- Waktu absen diambil dari server dan hari dihitung pada zona WIB (Asia/Jakarta).
- Satu absen masuk dan satu absen pulang per hari; absen pulang hanya setelah absen masuk.
- Foto wajib, JPG/PNG (diperiksa dari isi file), maksimal 5 MB.
- Foto disimpan di luar folder publik (default `backend/uploads/attendances`) dengan
  nama acak, dan hanya bisa dibuka pemiliknya atau HRD.
- Tidak ada endpoint untuk mengubah atau menghapus absensi, termasuk untuk HRD.

## Prasyarat

- Node.js 24+ dan [pnpm](https://pnpm.io/) 10+
- MySQL 8 (mis. dari Laragon/XAMPP)
- REST API di `backend/`, React + Vite + Tailwind di `frontend/`

## Menjalankan

1. **Database.** Buat database `hadirwfh` di MySQL, lalu siapkan environment backend:

   ```bash
   cp backend/.env.example backend/.env
   ```

   Isi `DATABASE_URL`. Buat `JWT_SECRET` minimal 32 byte:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
   ```

2. **Instal dependensi** (dari root, atau per folder):

   ```bash
   pnpm --dir backend install
   pnpm --dir frontend install
   ```

3. **Migrasi dan data contoh:**

   ```bash
   pnpm --dir backend exec prisma migrate deploy
   pnpm --dir backend seed
   ```

4. **Jalankan aplikasi** (dua terminal):

   ```bash
   pnpm --dir backend start:dev     # API di http://localhost:3000/api
   pnpm --dir frontend dev          # UI di http://localhost:5173
   ```

   Vite mem-proxy `/api` ke backend, sehingga cookie dan proteksi CSRF berjalan
   seolah satu origin.

## Akun contoh

Dibuat oleh `pnpm --dir backend seed` (idempoten). Data ini fiktif, bukan karyawan asli.

| Peran    | Email                | Password               |
| -------- | -------------------- | ---------------------- |
| Admin HRD| `hrd@hadirwfh.test`  | `HrdPassword123`       |
| Karyawan | `budi@hadirwfh.test` | `EmployeePassword123`  |
| Karyawan | `citra@hadirwfh.test`| `EmployeePassword123`  |

## Tes dan pemeriksaan

```bash
pnpm --dir backend test        # unit (Vitest)
pnpm --dir backend test:e2e    # e2e; memakai database hadirwfh_e2e (dibuat otomatis)
pnpm --dir backend lint
pnpm --dir frontend lint
pnpm --dir frontend build
```

## Catatan keamanan

- Login memakai JWT di cookie `httpOnly`, `SameSite=Lax` (set `COOKIE_SECURE=true`
  saat berjalan di HTTPS).
- Percobaan login dibatasi (5 per menit dan 20 per jam per IP).
- Request yang mengubah data dari origin lain ditolak (`enableCsrfProtection`).
- Password di-hash dengan scrypt (`PasswordHasher` dari `@nestjs/authentication`).
