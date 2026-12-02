# CutiFlow — Sistem Manajemen Cuti Karyawan

![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwind-css&logoColor=white)
![Database](https://img.shields.io/badge/Database-SQLite_%7C_PostgreSQL-336791?logo=postgresql&logoColor=white)
![Auth](https://img.shields.io/badge/Auth-JWT_(jose)_%2B_bcrypt-6366F1)

**CutiFlow** adalah aplikasi web manajemen pengajuan dan persetujuan cuti karyawan berbasis **Next.js App Router** dengan alur *approval* berjenjang (*Karyawan → Ketua Divisi → HRD*), perhitungan kuota & hari kerja otomatis, antarmuka modern bergaya *Floating Glass Sidebar & Bento Grid*, serta dukungan **database lokal otomatis (`node:sqlite`)** maupun **PostgreSQL eksternal**.

---

## Fitur Utama

### Berdasarkan Role Pengguna
- **Karyawan (`user`)**
  - Melihat dashboard personal, **SVG Circular Quota Ring**, rekan satu divisi, dan riwayat aktivitas terbaru.
  - Mengajukan cuti (penuh maupun setengah hari `0.5`) dengan kalkulasi hari kerja (*Senin–Jumat*) secara *real-time* dan validasi otomatis (minimal H-3 untuk Cuti Tahunan, wajib lampiran surat dokter untuk Cuti Sakit, deteksi bentrok tanggal, dan pengecekan sisa kuota).
  - Memantau progres 3 tahap (*Diajukan → Verifikasi Ketua → Persetujuan HRD*) serta membatalkan pengajuan berstatus `Pending` (kuota otomatis kembali).
- **Ketua Divisi (`ketua`)**
  - Memverifikasi pengajuan cuti anggota divisinya melalui konsol keputusan dua kolom (*Setujui & Teruskan ke HRD* atau *Tolak* dengan catatan wajib).
  - Mengajukan cuti pribadi yang langsung diteruskan ke HRD.
- **HRD (`hrd`)**
  - Memberikan persetujuan final untuk pengajuan karyawan yang telah diverifikasi Ketua Divisi, pengajuan Ketua Divisi/HRD, maupun karyawan tanpa Ketua Divisi.
  - Memantau pengajuan bulan ini, antrean persetujuan final, dan karyawan yang sedang cuti hari ini.
- **Admin (`admin`)**
  - Mengelola seluruh **Divisi Perusahaan** dalam tampilan kartu Bento berwarna lengkap dengan Ketua Divisi dan daftar anggotanya.
  - Mengelola **Direktori Pengguna** dengan pencarian langsung, filter per divisi & role, pergantian mode **Kartu 3D ↔ Tabel**, serta tambah akun baru.

### Pengalaman Antarmuka (UI/UX)
- **Floating Glass Sidebar** dengan badge antrean dinamis dan navigasi responsif untuk mobile.
- **Kanvas Partikel Konstelasi Interaktif (`60fps`)** yang bereaksi terhadap kursor mouse.
- **Kartu 3D Perspective Tilt + Glare**, **Conic Border Beam**, **CountUp Statistik**, **SVG Quota Ring**, serta tombol akun demo *auto-fill* di halaman login.

---

## Alur Persetujuan Cuti

```mermaid
flowchart LR
  A["Karyawan Mengajukan Cuti<br/>(Status: Pending)"] --> B["Verifikasi Ketua Divisi"]
  B -->|Setuju| C["Approved by Leader"]
  B -->|Tolak + Catatan| R1["Rejected"]
  C --> D["Persetujuan Final HRD"]
  D -->|Setuju| E["Approved"]
  D -->|Tolak + Catatan| R2["Rejected"]

  K["Ketua Divisi / HRD Mengajukan Cuti<br/>(Status: Pending)"] --> D
  A -.->|Dibatalkan Karyawan| X["Cancelled<br/>(Kuota Kembali)"]
```

---

## Teknologi yang Digunakan

| Lapisan | Teknologi |
| :--- | :--- |
| **Framework** | Next.js 14 (App Router, Server Components, Server Actions, Middleware) |
| **UI & Styling** | React 18, Tailwind CSS 3, Custom CSS 3D & Canvas Animations |
| **Database** | Built-in Node.js SQLite (`cuti.db`, mode default `DATABASE_URL=local`) & PostgreSQL (`pg`) |
| **Autentikasi** | JWT HS256 (`jose`), HTTP-only Cookie, Password Hashing (`bcryptjs`) |

---

## Struktur Proyek

```text
sistem-cuti/
├── .vscode/                  # Konfigurasi Launch (F5) & Tasks untuk VS Code
├── scripts/
│   └── seed.js               # Inisialisasi schema & seed 7 divisi + 22 pengguna
├── src/
│   ├── app/
│   │   ├── (app)/            # Halaman terproteksi (Dashboard, Cuti, Verifikasi, Persetujuan, Admin)
│   │   ├── login/            # Halaman Login interaktif + auto-fill akun demo
│   │   ├── globals.css       # Desain sistem, keyframes animasi, dan border beam
│   │   └── layout.js         # Root layout
│   ├── components/           # AppShell, AmbientCanvas, Motion (TiltCard, QuotaRing, CountUp), LeaveForm, UsersDirectory
│   ├── lib/                  # db.js, auth.js, session.js, cuti.js, actions.js
│   └── middleware.js         # Proteksi route & otorisasi berbasis role
├── schema.sql                # Skema tabel PostgreSQL (idempoten)
├── next.config.mjs           # Konfigurasi Next.js
├── .env.example              # Template variabel lingkungan
└── package.json
```

---

## Cara Menjalankan

### Prasyarat
- **Node.js v22.5+ / v24+** (direkomendasikan Node.js 24 agar database lokal `node:sqlite` langsung jalan tanpa instalasi tambahan).

### 1. Clone & Instal Dependensi
```bash
git clone https://github.com/andifaqiih/PROJEK-Sistem-Pengajuan-Cuti.git
cd PROJEK-Sistem-Pengajuan-Cuti
npm install
```

### 2. Konfigurasi `.env`
Salin file `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
Isi default `.env`:
```env
# Mode lokal otomatis (SQLite bawaan Node.js -> cuti.db, tanpa perlu password PostgreSQL)
DATABASE_URL=local
JWT_SECRET=ganti-dengan-string-acak-yang-panjang
```
> **Ingin memakai server PostgreSQL eksternal?** Cukup ubah `DATABASE_URL` menjadi:
> ```env
> DATABASE_URL=postgres://postgres:<PASSWORD_ANDA>@localhost:5432/cuti
> ```
> Script `npm run seed` akan otomatis membuat database `cuti` (jika belum ada) dan menerapkan `schema.sql`.

### 3. Seed Database & Jalankan Aplikasi
```bash
npm run seed
npm run dev
```
Atau langsung tekan **`F5`** di Visual Studio Code, lalu buka **http://localhost:3000**.

---

## Akun Demo & Struktur Divisi

Password untuk **semua akun contoh** adalah: **`057`**

### Akun Utama (Tersedia di Tombol Auto-Fill Halaman Login)
| Role | Username | Email | Nama |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin@cuti.test` | Admin Sistem |
| **HRD** | `hrd` | `hrd@cuti.test` | Siti HRD |
| **Ketua Divisi IT** | `ketua` | `ketua@cuti.test` | Budi Ketua |
| **Karyawan IT** | `karyawan` | `karyawan@cuti.test` | Andi Karyawan |

### 7 Divisi Perusahaan & Seluruh Anggota (Total 22 Pengguna)
| Divisi | Ketua Divisi (`username`) | Anggota (`username`) |
| :--- | :--- | :--- |
| **IT** | Budi Ketua (`ketua`) | Andi Karyawan (`karyawan`), Fajar Nugroho (`fajar.it`) |
| **HRD & GA** | Hendra Wijaya (`ketua.hrd`) | Siti HRD (`hrd`), Nadia Putri (`nadia.hrd`) |
| **Keuangan** | Dewi Lestari (`ketua.keuangan`) | Rizky Pratama (`rizky.keuangan`), Sari Wulandari (`sari.keuangan`) |
| **Pemasaran** | Dimas Saputra (`ketua.pemasaran`) | Ayu Kartika (`ayu.pemasaran`), Bagas Ramadhan (`bagas.pemasaran`) |
| **Operasional** | Eko Prasetyo (`ketua.operasional`) | Wahyu Hidayat (`wahyu.operasional`), Intan Permata (`intan.operasional`) |
| **Legal & Kepatuhan** | Ratna Kusuma (`ketua.legal`) | Arif Budiman (`arif.legal`), Melisa Anggraini (`melisa.legal`) |
| **Riset & Pengembangan** | Reza Mahendra (`ketua.rnd`) | Tiara Safitri (`tiara.rnd`), Ilham Fauzi (`ilham.rnd`) |

---

## Aturan Bisnis Cuti
- **Cuti Tahunan**: Memotong kuota tahunan (default 12 hari/tahun) dan wajib diajukan minimal **H-3** sebelum tanggal mulai.
- **Cuti Sakit**: Tidak memotong kuota tahunan, wajib mencantumkan keterangan/tautan surat dokter.
- **Cuti Khusus** (*Menikah, Melahirkan, Duka, Lainnya*): Tidak memotong kuota tahunan.
- **Hari Kerja**: Perhitungan durasi otomatis mengecualikan hari **Sabtu & Minggu**; mendukung cuti **setengah hari (`0.5`)**.
- **Anti-Bentrok & Reservasi Kuota**: Tanggal pengajuan aktif tidak boleh tumpang tindih, dan pengajuan `Pending` sementara mereservasi kuota hingga disetujui, ditolak, atau dibatalkan.
