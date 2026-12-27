# Spesifikasi Aplikasi HadirWFH

## Ringkasan

HadirWFH adalah aplikasi web untuk mencatat absensi karyawan WFH dengan bukti foto, serta mengelola data karyawan oleh HRD. Target selesai 3–4 hari, maksimal 5 hari.

| Peran     | Hak akses                                                                     |
| --------- | ----------------------------------------------------------------------------- |
| Karyawan  | Login, absen masuk dan pulang, melihat riwayat sendiri                        |
| Admin HRD | Login, menambah dan mengubah data karyawan, melihat semua absensi (view only) |

## Ruang lingkup

**Termasuk:**

- Aplikasi Absensi untuk karyawan
- Aplikasi Monitoring untuk Admin HRD
- Satu database dan satu sistem login untuk keduanya

**Tidak termasuk di versi pertama:** GPS, pengenalan wajah, cuti dan lembur, penggajian, notifikasi, dan ekspor laporan.

## Asumsi yang perlu dikonfirmasi

- Karyawan absen 2 kali sehari (masuk dan pulang), masing-masing dengan foto.
- Akun karyawan hanya dibuat oleh HRD.
- Zona waktu yang dipakai adalah WIB (Asia/Jakarta).
- Karyawan tidak dihapus, hanya dinonaktifkan, agar riwayat absensi tetap ada.

## Kebutuhan fungsional

| Kode | Fitur              | Perilaku                                                       |
| ---- | ------------------ | -------------------------------------------------------------- |
| F01  | Login dan logout   | Email dan password; diarahkan sesuai peran                     |
| F02  | Absen masuk        | Unggah foto, lalu sistem mencatat tanggal dan waktu            |
| F03  | Absen pulang       | Sama seperti absen masuk, hanya setelah absen masuk            |
| F04  | Riwayat absensi    | Karyawan melihat tanggal, jam, dan fotonya sendiri             |
| F05  | Daftar karyawan    | HRD melihat dan mencari berdasarkan nama atau NIK              |
| F06  | Tambah karyawan    | HRD mengisi data dan password awal                             |
| F07  | Ubah karyawan      | HRD mengubah data, mengatur ulang password, menonaktifkan akun |
| F08  | Monitoring absensi | HRD memfilter per tanggal dan karyawan, serta membuka foto     |

## Aturan bisnis

1. Waktu absen diambil dari server, tidak bisa diisi atau diubah pengguna.
2. Maksimal satu absen masuk dan satu absen pulang per karyawan per hari.
3. Foto wajib, berformat JPG atau PNG, maksimal 5 MB.
4. Foto boleh diambil dari kamera atau dipilih dari galeri.
5. Data absensi tidak bisa diubah atau dihapus lewat aplikasi, termasuk oleh HRD.
6. Email dan NIK harus unik.
7. Akun nonaktif tidak bisa login.

## Halaman

| Halaman          | Pengguna  | Isi                                           |
| ---------------- | --------- | --------------------------------------------- |
| Login            | Semua     | Form email dan password                       |
| Absensi hari ini | Karyawan  | Status, unggah foto, tombol masuk atau pulang |
| Riwayat          | Karyawan  | Daftar absensi pribadi                        |
| Data karyawan    | Admin HRD | Tabel, pencarian, form tambah dan ubah        |
| Monitoring       | Admin HRD | Tabel absensi, filter, pratinjau foto         |

## Struktur data

**employees**

| Kolom                  | Tipe     | Keterangan                   |
| ---------------------- | -------- | ---------------------------- |
| id                     | int      | Primary key                  |
| nik                    | varchar  | Unik                         |
| name                   | varchar  | Wajib                        |
| email                  | varchar  | Unik, untuk login            |
| password_hash          | varchar  | Hash bcrypt atau Argon2      |
| role                   | enum     | employee atau hrd            |
| department, position   | varchar  | Divisi dan jabatan, opsional |
| is_active              | boolean  | Default true                 |
| created_at, updated_at | datetime | Otomatis                     |

**attendances**

| Kolom        | Tipe     | Keterangan          |
| ------------ | -------- | ------------------- |
| id           | int      | Primary key         |
| employee_id  | int      | Relasi ke employees |
| work_date    | date     | Tanggal WIB         |
| type         | enum     | IN atau OUT         |
| submitted_at | datetime | Waktu server        |
| photo_path   | varchar  | Lokasi file foto    |

Kombinasi employee_id, work_date, dan type harus unik.

## Teknologi

Backend NestJS (TypeScript) dengan Prisma ORM 7 dan MySQL. Frontend React (TypeScript) dengan Vite. Keduanya berada dalam satu repository, di folder backend dan frontend. Package manager yang dipakai adalah pnpm. Frontend berkomunikasi dengan backend lewat REST API, dan login memakai JWT dalam cookie httpOnly.

## Keamanan

- Setiap halaman dan permintaan diperiksa login dan perannya di server.
- Foto disimpan di luar folder publik dan hanya bisa dibuka pemiliknya atau HRD.
- Jenis file diperiksa dari isinya, lalu file diberi nama acak.
- Form dilindungi CSRF, dan percobaan login dibatasi.
- Aplikasi yang sudah online wajib memakai HTTPS.

## Kriteria penerimaan

- [ ] Karyawan dan HRD bisa login dan hanya melihat halaman sesuai perannya.
- [ ] Absen dengan foto tersimpan beserta waktu server.
- [ ] Absen ganda di hari yang sama ditolak.
- [ ] File selain JPG/PNG atau lebih dari 5 MB ditolak.
- [ ] HRD bisa menambah, mengubah, dan menonaktifkan karyawan.
- [ ] HRD bisa melihat absensi dan foto, tanpa tombol ubah atau hapus.
- [ ] Karyawan tidak bisa membuka data atau foto karyawan lain.

## Jadwal

| Hari | Target                                          |
| ---- | ----------------------------------------------- |
| 1    | Setup proyek, database, login, dan peran        |
| 2    | Data master karyawan (F05–F07)                  |
| 3    | Absensi, riwayat, dan monitoring (F02–F04, F08) |
| 4    | Pengujian dan perbaikan                         |
| 5    | Cadangan, deploy, dan dokumentasi               |

## Instruksi untuk AI Agent

> Bangun aplikasi HadirWFH sesuai dokumen spesifikasi ini. Sebelum menulis kode, sebutkan hal yang belum jelas dan buat rencana bertahap. Kerjakan satu tahap per langkah sesuai jadwal. Di setiap tahap, tulis tes, jalankan, lalu laporkan hasilnya sebelum lanjut. Jangan menambah fitur di luar ruang lingkup. Gunakan data contoh, bukan data karyawan asli. Sertakan seeder satu akun HRD dan README cara menjalankan aplikasi. Ikuti aturan commit di AGENTS.md.
