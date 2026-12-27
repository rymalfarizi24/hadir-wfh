# HadirWFH

Aplikasi web absensi karyawan WFH dengan bukti foto, sekaligus monitoring absensi untuk Admin HRD. Karyawan mencatat absen masuk dan pulang dari browser (kamera langsung atau file), sedangkan HRD mengelola data karyawan dan melihat absensi semua orang.

Spesifikasi produk ada di [`docs/spesifikasi.md`](docs/spesifikasi.md); aturan kontribusi ada di [`AGENTS.md`](AGENTS.md).

## Fitur

**Karyawan**

- Login dan logout.
- Absen masuk dan absen pulang, masing-masing sekali per hari, dengan foto wajib (kamera langsung atau pilih dari galeri).
- Melihat status absensi hari ini (jam masuk/pulang menurut server).
- Riwayat absensi sendiri, dikelompokkan per hari, dengan pratinjau foto.

<p align="center">
<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/80e0f950-f8a3-4cbb-b777-24222cd44f34" />
</p>

**Admin HRD**

- Login dan logout.
- Dashboard: jumlah hadir hari ini, belum absen, sudah pulang, persentase kehadiran, dan daftar karyawan yang belum absen. Hanya karyawan aktif yang dihitung; akun HRD tidak termasuk.
- Data karyawan: tabel, pencarian berdasarkan nama atau NIK, tambah karyawan, ubah data, reset password, serta nonaktifkan/aktifkan akun.
- Monitoring absensi: filter per tanggal dan per karyawan, ringkasan, serta pratinjau foto. Hanya bisa dilihat, tidak bisa diubah atau dihapus.
  
<p align="center">
<img width="800" alt="image" src="https://github.com/user-attachments/assets/fe3af9d9-cf13-40ee-9112-4ffa926330bb" />
</p>

**Aturan absensi yang berlaku**

- Waktu absen diambil dari server dan hari dihitung di zona WIB (Asia/Jakarta), bukan dari jam perangkat pengguna.
- Satu absen masuk dan satu absen pulang per karyawan per hari; absen pulang hanya bisa setelah absen masuk.
- Foto wajib, JPG atau PNG (diperiksa dari isi file, bukan nama file), maksimal 5 MB.
- Foto disimpan di luar folder web publik dengan nama acak dan hanya bisa dibuka oleh pemiliknya atau HRD.
- Karyawan tidak pernah dihapus, hanya dinonaktifkan, agar riwayat absensi tetap utuh. Akun nonaktif tidak bisa login dan sesinya langsung tidak berlaku.
- Akun HRD aktif terakhir tidak bisa dinonaktifkan.
- Tidak ada endpoint untuk mengubah atau menghapus absensi, termasuk untuk HRD.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Backend | NestJS 12 (TypeScript, ESM), Prisma ORM 7 dengan driver adapter MariaDB (`@prisma/adapter-mariadb`), MySQL/MariaDB |
| Autentikasi | `@nestjs/authentication` (JWT HS256 di cookie httpOnly, hash password scrypt), `@nestjs/authorization` (policy per role), `@nestjs/throttler` (pembatas percobaan login) |
| Validasi | Zod melalui `StandardSchemaValidationPipe` |
| Upload foto | multer (memory storage, batas 5 MB) + `file-type` untuk memeriksa isi file |
| Frontend | React 19, TypeScript, Vite 8, React Router 7 |
| Tampilan | Tailwind CSS v4, komponen bergaya shadcn/ui dengan Radix UI, font Inter, ikon lucide-react, toast Sonner |
| Paket | pnpm 10 (Node.js 26 dipakai saat pengembangan) |

## Prasyarat

- Node.js (proyek ini dikembangkan dengan Node.js 26) dan [pnpm](https://pnpm.io/) 10.
- MySQL 8 atau MariaDB, misalnya dari Laragon/XAMPP, berjalan di `localhost:3306`.
- Git.

## Instalasi

Seluruh perintah dijalankan dari root repository. `backend/` dan `frontend/` adalah dua paket terpisah, sehingga dependensi dipasang per folder.

1. **Pasang dependensi**

   ```bash
   pnpm --dir backend install
   pnpm --dir frontend install
   ```

2. **Siapkan environment backend**

   ```bash
   cp backend/.env.example backend/.env
   ```

   Isi `backend/.env`. Variabel yang dibaca backend divalidasi saat startup, jadi nilai yang salah atau kosong akan menggagalkan proses dengan pesan yang jelas.

   | Variabel | Wajib | Contoh / default | Keterangan |
   | --- | --- | --- | --- |
   | `DATABASE_URL` | ya | `mysql://root:@localhost:3306/hadirwfh` | Harus diawali `mysql://`. |
   | `JWT_SECRET` | ya | — | Minimal 32 byte. Buat dengan `node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`. |
   | `JWT_TTL` | tidak | `12h` | Masa berlaku token sesi. |
   | `COOKIE_SECURE` | tidak | `false` | Set `true` jika aplikasi diakses lewat HTTPS. |
   | `FRONTEND_ORIGIN` | tidak | `http://localhost:5173` | Origin frontend; dipakai untuk CORS dan proteksi CSRF. |
   | `UPLOAD_DIR` | tidak | `uploads` | Folder penyimpanan foto, relatif terhadap folder kerja backend. |
   | `PORT` | tidak | `3000` | Port API. |

   Contoh isi `backend/.env` minimal:

   ```dotenv
   DATABASE_URL="mysql://root:@localhost:3306/hadirwfh"
   JWT_SECRET="isi-dengan-hasil-random-48-byte-base64"
   JWT_TTL=12h
   COOKIE_SECURE=false
   FRONTEND_ORIGIN=http://localhost:5173
   UPLOAD_DIR=uploads
   PORT=3000
   ```

   Jangan commit `backend/.env` (sudah diabaikan oleh `.gitignore`).

3. **Buat database**

   Buat database kosong di MySQL, contoh:

   ```sql
   CREATE DATABASE hadirwfh CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

   Backend juga membutuhkan client Prisma yang di-generate ke `backend/src/generated/`. Folder itu diabaikan Git, jadi hasilkan setelah instalasi atau setiap kali `schema.prisma` berubah:

   ```bash
   pnpm --dir backend exec prisma generate
   ```

## Migrasi database dan seeder

Konfigurasi Prisma CLI ada di `backend/prisma7.config.ts` (schema `prisma/schema.prisma`, seed `tsx prisma/seed.ts`); `DATABASE_URL` dibaca dari `backend/.env`, jadi jalankan perintah dari folder `backend`.

```bash
# Terapkan migrasi yang sudah ada
pnpm --dir backend exec prisma migrate deploy

# Hanya saat mengembangkan perubahan schema: buat migrasi baru
pnpm --dir backend exec prisma migrate dev --name nama_perubahan
```

**Seeder akun HRD dan karyawan contoh.** Seeder bersifat idempoten (memakai `upsert` berdasarkan email), jadi aman dijalankan berulang. Datanya fiktif, bukan karyawan asli.

```bash
pnpm --dir backend seed
```

| Peran | Email | Password | NIK |
| --- | --- | --- | --- |
| Admin HRD | `hrd@hadirwfh.test` | `HrdPassword123` | `HRD0001` |
| Karyawan | `budi@hadirwfh.test` | `EmployeePassword123` | `EMP0001` |
| Karyawan | `citra@hadirwfh.test` | `EmployeePassword123` | `EMP0002` |

Akun HRD untuk produksi sebaiknya dibuat dengan data sendiri, bukan memakai akun contoh di atas.

## Menjalankan aplikasi

Gunakan dua terminal.

```bash
# Terminal 1 — API
pnpm --dir backend start:dev     # http://localhost:3000/api

# Terminal 2 — frontend
pnpm --dir frontend dev          # http://localhost:5173
```

- Vite mem-proxy `/api` ke `http://localhost:3000`, sehingga frontend dan API terlihat satu origin. Cookie sesi dan proteksi CSRF berjalan seperti di produksi.
- Semua endpoint API diawali `/api` (global prefix).
- Buka `http://localhost:5173`, login dengan akun dari seeder. HRD diarahkan ke `/dashboard`, karyawan ke `/`.

Perintah lain:

```bash
pnpm --dir backend build         # kompilasi ke backend/dist
pnpm --dir backend start:prod    # jalankan hasil build (node dist/main)
pnpm --dir frontend build        # build produksi frontend
pnpm --dir frontend preview      # pratinjau hasil build
```

Perintah tes dan lint tersedia di masing-masing paket (`pnpm --dir backend test`, `pnpm --dir backend test:e2e`, `pnpm --dir backend lint`, `pnpm --dir frontend lint`). Tes e2e memakai database terpisah: nama database pada `DATABASE_URL` (atau `E2E_DATABASE_URL`) diganti menjadi `hadirwfh_e2e`, dan migrasi dijalankan otomatis sebelum tes.

## Struktur folder

```text
hadirwfh2/
├─ backend/
│  ├─ prisma/
│  │  ├─ schema.prisma          # model Employee & Attendance, enum Role & AttendanceType
│  │  ├─ migrations/            # riwayat migrasi SQL
│  │  └─ seed.ts                # seeder akun HRD + karyawan contoh
│  ├─ prisma7.config.ts         # konfigurasi Prisma CLI (schema, migrasi, seed)
│  ├─ src/
│  │  ├─ main.ts                # bootstrap, listen pada PORT
│  │  ├─ app.module.ts          # modul root
│  │  ├─ app.setup.ts           # prefix /api, cookie parser, CORS, CSRF, validasi
│  │  ├─ config/env.ts          # skema env (Zod)
│  │  ├─ auth/                  # login/logout, JWT cookie, policy, throttle
│  │  ├─ employee/              # CRUD data karyawan (HRD)
│  │  ├─ attendance/            # absen, riwayat hari ini, foto, aturan WIB
│  │  ├─ monitoring/            # monitoring harian + ringkasan dashboard HRD
│  │  ├─ prisma/                # PrismaService dengan driver adapter
│  │  └─ generated/prisma/      # client Prisma hasil generate (tidak masuk Git)
│  ├─ test/                     # tes e2e (Vitest + Supertest) dan setup database
│  └─ uploads/attendances/      # foto absensi (tidak masuk Git)
├─ frontend/
│  ├─ src/
│  │  ├─ pages/                 # Login, Dashboard HRD, Employees, Monitoring, Absensi, Riwayat
│  │  ├─ components/            # layout per role, form, kamera, pratinjau foto, komponen UI
│  │  ├─ lib/                   # klien API, tipe data, format WIB, pesan error, toast
│  │  └─ auth/                  # AuthContext, tipe user, helper redirect per role
│  ├─ index.html
│  └─ vite.config.ts            # proxy /api ke backend
├─ docs/                        # spesifikasi dan acuan desain
├─ AGENTS.md                    # aturan kontribusi (format commit, alur kerja)
└─ package.json                 # husky + commitlint
```

Model data utama:

- `employees` — `id`, `nik` (unik), `name`, `email` (unik), `password_hash`, `role` (`EMPLOYEE`/`HRD`), `department`, `position`, `is_active`, timestamps.
- `attendances` — `id`, `employee_id`, `work_date` (tanggal WIB disimpan sebagai tengah malam UTC), `type` (`IN`/`OUT`), `submitted_at`, `photo_path` (nama file di `UPLOAD_DIR/attendances`). Kombinasi `(employee_id, work_date, type)` unik, sehingga satu absen masuk dan satu absen pulang per hari terjamin di level database.

## Daftar endpoint API

Semua endpoint memakai prefix `/api`. Autentikasi lewat cookie `access_token` (httpOnly, SameSite=Lax). Request yang mengubah data dari origin lain ditolak oleh proteksi CSRF.

| Method | Path | Akses | Keterangan |
| --- | --- | --- | --- |
| GET | `/api` | publik | Pemeriksaan sederhana, mengembalikan teks. |
| POST | `/api/auth/login` | publik | Body JSON `{ email, password }`. Mengembalikan `{ user }` dan memasang cookie sesi. Dibatasi 10 percobaan/menit dan 50/jam per IP. |
| POST | `/api/auth/logout` | publik | Menghapus cookie sesi. Balasan `204`. |
| GET | `/api/auth/me` | login | Data pengguna yang sedang login (`id`, `nik`, `name`, `email`, `role`, `isActive`). |
| GET | `/api/employees?search=` | HRD | Daftar karyawan, bisa dicari berdasarkan nama atau NIK. Tidak ada paginasi. |
| GET | `/api/employees/:id` | HRD | Satu karyawan. |
| POST | `/api/employees` | HRD | Body `{ nik, name, email, password, department?, position? }`. Role selalu `EMPLOYEE`. NIK/email duplikat ditolak `409`. |
| PATCH | `/api/employees/:id` | HRD | Ubah sebagian data; `password` mengisi ulang password, `isActive` mengaktifkan/menonaktifkan akun. |
| POST | `/api/attendances` | karyawan | `multipart/form-data` dengan `type` (`IN`/`OUT`) dan `photo` (JPG/PNG maks. 5 MB). Waktu diambil dari server. |
| GET | `/api/attendances/today` | karyawan | Status hari ini: `{ workDate, checkIn, checkOut }`. |
| GET | `/api/attendances/me?from=&to=` | karyawan | Riwayat absensi sendiri (`YYYY-MM-DD`, opsional), terbaru di atas. |
| GET | `/api/attendances/:id/photo` | login | Foto absensi; hanya pemilik atau HRD. |
| GET | `/api/monitoring/attendances?date=&employeeId=` | HRD | Absensi satu hari (default hari ini WIB) beserta ringkasan; satu baris per karyawan. |
| GET | `/api/monitoring/dashboard` | HRD | Angka dashboard hari ini: total karyawan aktif, hadir, belum absen, sudah pulang, persentase, dan daftar yang belum absen. |

Contoh pemanggilan:

```bash
# Login, simpan cookie sesi
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"hrd@hadirwfh.test","password":"HrdPassword123"}' \
  http://localhost:3000/api/auth/login

# Dashboard HRD
curl -b cookies.txt http://localhost:3000/api/monitoring/dashboard

# Absen masuk (karyawan)
curl -b cookies.txt -F type=IN -F photo=@foto.jpg \
  http://localhost:3000/api/attendances
```

## Backup database dan foto

Data absensi tersimpan di dua tempat: baris di database dan file foto di folder uploads. Database hanya menyimpan **nama file** foto, jadi backup database saja tidak cukup — pulihkan keduanya bersamaan agar foto tetap bisa dibuka.

**Database (MySQL/MariaDB)**

```bash
# Backup
mysqldump -u root -p hadirwfh > hadirwfh-$(date +%Y%m%d).sql

# Restore
mysql -u root -p hadirwfh < hadirwfh-YYYYMMDD.sql
```

**Folder foto**

Folder default adalah `backend/uploads/attendances` (atau `UPLOAD_DIR/attendances` bila diubah). Saat aplikasi berjalan, menyalin folder cukup; cukup hentikan penulisan (mis. matikan backend sebentar) bila ingin konsisten.

```bash
# Backup
tar -czf uploads-$(date +%Y%m%d).tar.gz -C backend uploads

# Restore
tar -xzf uploads-YYYYMMDD.tar.gz -C backend
```

Jika sebuah baris absensi menunjuk ke file yang hilang, endpoint foto mengembalikan `404`; baris absensinya tetap ada.

## Keterbatasan yang diketahui

- **Foto disimpan di disk lokal** (`UPLOAD_DIR`), bukan object storage. Aplikasi dengan lebih dari satu instance harus memakai disk bersama, jika tidak foto hanya ada di instance yang menerima unggahan.
- **Tanpa paginasi.** Daftar karyawan, riwayat absensi, dan monitoring harian mengembalikan semua baris yang cocok. Akan melambat bila datanya sudah sangat banyak.
- **Tidak ada pembuatan akun mandiri.** Akun hanya dibuat HRD; karyawan tidak bisa mendaftar, dan tidak ada halaman untuk mengganti password sendiri (hanya HRD yang bisa mereset).
- **Tidak ada pembatalan sesi terpusat.** Logout hanya menghapus cookie di browser; token yang sudah terlanjur dipegang tetap berlaku sampai kedaluwarsa (`JWT_TTL`, default 12 jam). Akun yang dinonaktifkan langsung kehilangan akses karena sesinya dicek ulang di setiap request.
- **Pembatas login bersifat in-memory** per proses, jadi tidak dibagi antar instance dan ter-reset saat server restart.
- **Zona waktu tetap WIB.** Asia/Jakarta ditentukan di kode dan tidak bisa diubah lewat konfigurasi.
- **Kamera langsung butuh secure context** (HTTPS atau `http://localhost`). Di luar itu tombol kamera tidak ditampilkan dan pengguna memilih file dari galeri.
- **Absensi tidak bisa diubah atau dihapus** lewat aplikasi, termasuk oleh HRD, dan tidak ada koreksi absensi. Ini disengaja agar bukti absen tetap utuh.
- **Di luar ruang lingkup versi ini**: GPS/lokasi, pengenalan wajah, cuti dan lembur, penggajian, notifikasi, dan ekspor laporan (lihat `docs/spesifikasi.md`).
- **Belum ada konfigurasi deployment** (Docker, reverse proxy, atau CI) di repository ini. Untuk produksi, jalankan backend di belakang HTTPS dan set `COOKIE_SECURE=true`.

## Kontribusi

- Ikuti aturan di [`AGENTS.md`](AGENTS.md), termasuk format commit `type(scope): description`.
- Commit message diperiksa otomatis oleh commitlint lewat hook husky saat `git commit`.
- Jangan commit `backend/.env`, `node_modules`, `backend/uploads`, atau `backend/src/generated`.
