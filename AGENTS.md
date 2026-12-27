# Aturan untuk AI Agent

Baca `docs/spesifikasi.md` sebelum mengerjakan apa pun. Gunakan pnpm.

## Aturan commit

Format: `type(scope): description`

- Tulis dalam bahasa Inggris, huruf kecil, kalimat perintah, tanpa titik di akhir.
- `scope` adalah nama fitur, misalnya `auth`, `employee`, `attendance`, `monitoring`.
- Tanpa atribusi AI pada commit: jangan menulis `Co-Authored-By: Claude`, `Generated with Claude Code`, atau `Claude-Session`.

| Type     | Dipakai untuk                               |
| -------- | ------------------------------------------- |
| feat     | Fitur baru                                  |
| change   | Mengubah perilaku fitur yang sudah ada      |
| fix      | Memperbaiki bug                             |
| refactor | Merapikan kode tanpa mengubah perilaku      |
| test     | Menambah atau mengubah tes                  |
| docs     | Dokumentasi                                 |
| chore    | Konfigurasi, dependensi, dan pekerjaan lain |

Contoh:

- `feat(auth): add login with jwt cookie`
- `change(attendance): limit photo size to 5 mb`
- `fix(employee): reject duplicate nik`
- `refactor(monitoring): extract date filter`

## Alur kerja

1. Satu commit untuk satu perubahan logis.
2. Jalankan tes dan lint sebelum commit. Jangan commit jika gagal.
3. Commit setiap kali satu fitur selesai, lalu laporkan pesan commit-nya.
4. Jangan commit `.env`, `node_modules`, atau folder `uploads`.
5. Jangan push atau mengubah riwayat Git tanpa diminta.
