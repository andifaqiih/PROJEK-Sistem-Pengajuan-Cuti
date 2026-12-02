const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const PASSWORD_DEFAULT = '057';

const SQLITE_SCHEMA = `
create table if not exists divisions (
  id integer primary key autoincrement,
  name varchar(100) unique not null,
  description text,
  head_id integer unique references users(id) on delete set null,
  created_at text default (datetime('now'))
);

create table if not exists users (
  id integer primary key autoincrement,
  username varchar(50) unique not null,
  email varchar(150) unique not null,
  password_hash text not null,
  full_name varchar(150) not null,
  role varchar(10) not null check (role in ('admin','user','ketua','hrd')),
  division_id integer references divisions(id) on delete set null,
  quota_tahunan real not null default 12,
  active integer not null default 1,
  joined_at text not null default (date('now'))
);

create table if not exists leave_types (
  id integer primary key autoincrement,
  name varchar(100) unique not null,
  potong_kuota integer not null default 0,
  min_notice_days integer not null default 0,
  requires_attachment integer not null default 0
);

insert or ignore into leave_types (name, potong_kuota, min_notice_days, requires_attachment) values
  ('Cuti Tahunan', 1, 3, 0),
  ('Cuti Sakit', 0, 0, 1),
  ('Cuti Menikah', 0, 0, 0),
  ('Cuti Melahirkan', 0, 0, 0),
  ('Cuti Duka', 0, 0, 0),
  ('Cuti Lainnya', 0, 0, 0);

create table if not exists leave_requests (
  id integer primary key autoincrement,
  user_id integer not null references users(id) on delete cascade,
  leave_type_id integer not null references leave_types(id),
  start_date text not null,
  end_date text not null,
  days real not null,
  half_day integer not null default 0,
  reason text not null,
  handover_user_id integer references users(id),
  task_notes text,
  address text,
  emergency_contact varchar(50),
  attachment_note text,
  status varchar(30) not null default 'Pending',
  leader_id integer references users(id),
  leader_note text,
  hrd_id integer references users(id),
  hrd_note text,
  cancel_reason text,
  created_at text default (datetime('now')),
  check (end_date >= start_date)
);
`;

// [username, email, full_name, role, division_name]
const AKUN = [
  ['admin', 'admin@cuti.test', 'Admin Sistem', 'admin', null],

  // IT
  ['ketua', 'ketua@cuti.test', 'Budi Ketua', 'ketua', 'IT'],
  ['karyawan', 'karyawan@cuti.test', 'Andi Karyawan', 'user', 'IT'],
  ['fajar.it', 'fajar.it@cuti.test', 'Fajar Nugroho', 'user', 'IT'],

  // HRD & GA
  ['hrd', 'hrd@cuti.test', 'Siti HRD', 'hrd', 'HRD & GA'],
  ['ketua.hrd', 'ketua.hrd@cuti.test', 'Hendra Wijaya', 'ketua', 'HRD & GA'],
  ['nadia.hrd', 'nadia.hrd@cuti.test', 'Nadia Putri', 'user', 'HRD & GA'],

  // Keuangan
  ['ketua.keuangan', 'ketua.keuangan@cuti.test', 'Dewi Lestari', 'ketua', 'Keuangan'],
  ['rizky.keuangan', 'rizky.keuangan@cuti.test', 'Rizky Pratama', 'user', 'Keuangan'],
  ['sari.keuangan', 'sari.keuangan@cuti.test', 'Sari Wulandari', 'user', 'Keuangan'],

  // Pemasaran
  ['ketua.pemasaran', 'ketua.pemasaran@cuti.test', 'Dimas Saputra', 'ketua', 'Pemasaran'],
  ['ayu.pemasaran', 'ayu.pemasaran@cuti.test', 'Ayu Kartika', 'user', 'Pemasaran'],
  ['bagas.pemasaran', 'bagas.pemasaran@cuti.test', 'Bagas Ramadhan', 'user', 'Pemasaran'],

  // Operasional
  ['ketua.operasional', 'ketua.operasional@cuti.test', 'Eko Prasetyo', 'ketua', 'Operasional'],
  ['wahyu.operasional', 'wahyu.operasional@cuti.test', 'Wahyu Hidayat', 'user', 'Operasional'],
  ['intan.operasional', 'intan.operasional@cuti.test', 'Intan Permata', 'user', 'Operasional'],

  // Legal & Kepatuhan
  ['ketua.legal', 'ketua.legal@cuti.test', 'Ratna Kusuma', 'ketua', 'Legal & Kepatuhan'],
  ['arif.legal', 'arif.legal@cuti.test', 'Arif Budiman', 'user', 'Legal & Kepatuhan'],
  ['melisa.legal', 'melisa.legal@cuti.test', 'Melisa Anggraini', 'user', 'Legal & Kepatuhan'],

  // Riset & Pengembangan
  ['ketua.rnd', 'ketua.rnd@cuti.test', 'Reza Mahendra', 'ketua', 'Riset & Pengembangan'],
  ['tiara.rnd', 'tiara.rnd@cuti.test', 'Tiara Safitri', 'user', 'Riset & Pengembangan'],
  ['ilham.rnd', 'ilham.rnd@cuti.test', 'Ilham Fauzi', 'user', 'Riset & Pengembangan'],
];

// [name, description, head_username]
const DIVISI = [
  ['IT', 'Divisi Teknologi Informasi', 'ketua'],
  ['HRD & GA', 'Divisi Sumber Daya Manusia dan Umum', 'ketua.hrd'],
  ['Keuangan', 'Divisi Keuangan, Akuntansi, dan Perpajakan', 'ketua.keuangan'],
  ['Pemasaran', 'Divisi Pemasaran, Penjualan, dan Hubungan Pelanggan', 'ketua.pemasaran'],
  ['Operasional', 'Divisi Operasional, Produksi, dan Logistik', 'ketua.operasional'],
  ['Legal & Kepatuhan', 'Divisi Hukum, Regulasi, dan Kepatuhan Perusahaan', 'ketua.legal'],
  ['Riset & Pengembangan', 'Divisi Inovasi Produk dan Pengembangan Bisnis', 'ketua.rnd'],
];

async function ensurePostgresDatabase(connectionString) {
  const url = new URL(connectionString);
  const dbName = url.pathname.replace(/^\//, '');
  if (!dbName || !/^[a-zA-Z0-9_]+$/.test(dbName)) {
    throw new Error(`Nama database di DATABASE_URL tidak valid: "${dbName}"`);
  }

  const testPool = new Pool({ connectionString });
  try {
    await testPool.query('select 1');
    return;
  } catch (err) {
    if (err.code !== '3D000') throw err;
  } finally {
    await testPool.end();
  }

  url.pathname = '/postgres';
  const adminPool = new Pool({ connectionString: url.toString() });
  try {
    await adminPool.query(`create database "${dbName}"`);
    console.log(`Database "${dbName}" berhasil dibuat.`);
  } finally {
    await adminPool.end();
  }
}

(async () => {
  const connectionString = (process.env.DATABASE_URL || '').trim();
  const isExternalPg =
    connectionString.startsWith('postgres://') || connectionString.startsWith('postgresql://');
  const hash = await bcrypt.hash(PASSWORD_DEFAULT, 10);

  if (isExternalPg) {
    await ensurePostgresDatabase(connectionString);
    const pool = new Pool({ connectionString });
    try {
      const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
      await pool.query(schemaSql);

      const userIdByUsername = {};
      for (const [u, e, n, r] of AKUN) {
        const { rows: [row] } = await pool.query(
          'insert into users (username, email, password_hash, full_name, role) values ($1,$2,$3,$4,$5) on conflict (username) do update set email = excluded.email, password_hash = excluded.password_hash, full_name = excluded.full_name, role = excluded.role returning id',
          [u, e, hash, n, r]
        );
        userIdByUsername[u] = row.id;
      }

      const divIdByName = {};
      for (const [namaDiv, deskripsi, headUser] of DIVISI) {
        const headId = headUser ? userIdByUsername[headUser] : null;
        const { rows: [row] } = await pool.query(
          'insert into divisions (name, description, head_id) values ($1, $2, $3) on conflict (name) do update set description = excluded.description, head_id = excluded.head_id returning id',
          [namaDiv, deskripsi, headId]
        );
        divIdByName[namaDiv] = row.id;
      }

      for (const [u, , , , namaDiv] of AKUN) {
        if (namaDiv && divIdByName[namaDiv]) {
          await pool.query('update users set division_id=$1 where username=$2', [divIdByName[namaDiv], u]);
        }
      }

      console.log(`Schema & seed PostgreSQL selesai (${AKUN.length} pengguna, ${DIVISI.length} divisi). Password semua akun: ${PASSWORD_DEFAULT}`);
    } finally {
      await pool.end();
    }
  } else {
    const { DatabaseSync } = require('node:sqlite');
    const dbPath = path.join(__dirname, '..', 'cuti.db');
    const db = new DatabaseSync(dbPath);
    try {
      db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
      db.exec(SQLITE_SCHEMA);

      const upsertUser = db.prepare(
        'insert into users (username, email, password_hash, full_name, role) values (?, ?, ?, ?, ?) on conflict (username) do update set email = excluded.email, password_hash = excluded.password_hash, full_name = excluded.full_name, role = excluded.role returning id'
      );
      const userIdByUsername = {};
      for (const [u, e, n, r] of AKUN) {
        const row = upsertUser.get(u, e, hash, n, r);
        userIdByUsername[u] = row.id;
      }

      const upsertDiv = db.prepare(
        'insert into divisions (name, description, head_id) values (?, ?, ?) on conflict (name) do update set description = excluded.description, head_id = excluded.head_id returning id'
      );
      const divIdByName = {};
      for (const [namaDiv, deskripsi, headUser] of DIVISI) {
        const headId = headUser ? userIdByUsername[headUser] : null;
        const row = upsertDiv.get(namaDiv, deskripsi, headId);
        divIdByName[namaDiv] = row.id;
      }

      const setDiv = db.prepare('update users set division_id=? where username=?');
      for (const [u, , , , namaDiv] of AKUN) {
        if (namaDiv && divIdByName[namaDiv]) {
          setDiv.run(divIdByName[namaDiv], u);
        }
      }

      console.log(`Schema & seed database lokal (cuti.db) selesai (${AKUN.length} pengguna, ${DIVISI.length} divisi). Password semua akun: ${PASSWORD_DEFAULT}`);
    } finally {
      db.close();
    }
  }
})().catch((err) => {
  console.error('Gagal menjalankan seed:', err.message);
  process.exit(1);
});
