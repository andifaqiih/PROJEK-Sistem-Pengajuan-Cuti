# Sistem Manajemen Cuti Karyawan

## Cara menjalankan
1. `npm install`
2. Salin `.env.example` menjadi `.env` (default `DATABASE_URL=local` memakai database lokal otomatis `cuti.db` bawaan Node.js tanpa perlu setup password; atau ganti ke URL server PostgreSQL `postgres://...`)
3. `npm run seed` (otomatis membuat tabel & akun contoh, password semua akun: `057`)
4. `npm run dev` (atau tekan **F5** di VS Code) lalu buka http://localhost:3000

Akun contoh: `admin`, `hrd`, `ketua` (Ketua Divisi IT), `karyawan` (anggota IT).

## Alur approval
- Karyawan mengajukan cuti -> Ketua Divisi verifikasi (Approved by Leader / Rejected) -> HRD final (Approved / Rejected).
- Ketua Divisi mengajukan cuti -> langsung ke HRD (Pending -> Approved / Rejected).
- Pengajuan Pending bisa dibatalkan karyawan, dan kuota otomatis kembali karena status tidak lagi dihitung.
