# Sistem Manajemen Cuti Karyawan

## Cara menjalankan
1. `npm install`
2. Salin `.env.example` menjadi `.env`, lalu sesuaikan password PostgreSQL pada `DATABASE_URL` dan isi `JWT_SECRET`
3. `npm run seed` (otomatis membuat database `cuti` jika belum ada, menjalankan `schema.sql`, dan membuat akun contoh dengan password: `password123`)
4. `npm run dev` lalu buka http://localhost:3000

Akun contoh: `admin`, `hrd`, `ketua` (Ketua Divisi IT), `karyawan` (anggota IT).

## Alur approval
- Karyawan mengajukan cuti -> Ketua Divisi verifikasi (Approved by Leader / Rejected) -> HRD final (Approved / Rejected).
- Ketua Divisi mengajukan cuti -> langsung ke HRD (Pending -> Approved / Rejected).
- Pengajuan Pending bisa dibatalkan karyawan, dan kuota otomatis kembali karena status tidak lagi dihitung.
