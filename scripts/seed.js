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

const AKUN = [
  ['admin', 'admin@cuti.test', 'Admin Sistem', 'admin'],
  ['hrd', 'hrd@cuti.test', 'Siti HRD', 'hrd'],
  ['ketua', 'ketua@cuti.test', 'Budi Ketua', 'ketua'],
  ['karyawan', 'karyawan@cuti.test', 'Andi Karyawan', 'user'],
];

const DIVISI_LAIN = [
  ['HRD & GA', 'Divisi Sumber Daya Manusia dan Umum'],
  ['Keuangan', 'Divisi Keuangan, Akuntansi, dan Perpajakan'],
  ['Pemasaran', 'Divisi Pemasaran, Penjualan, dan Hubungan Pelanggan'],
  ['Operasional', 'Divisi Operasional, Produksi, dan Logistik'],
  ['Legal & Kepatuhan', 'Divisi Hukum, Regulasi, dan Kepatuhan Perusahaan'],
  ['Riset & Pengembangan', 'Divisi Inovasi Produk dan Pengembangan Bisnis'],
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
      for (const [u, e, n, r] of AKUN) {
        await pool.query(
          'insert into users (username, email, password_hash, full_name, role) values ($1,$2,$3,$4,$5) on conflict (username) do update set email = excluded.email, password_hash = excluded.password_hash, full_name = excluded.full_name, role = excluded.role',
          [u, e, hash, n, r]
        );
      }
      const { rows: [ketua] } = await pool.query("select id from users where username='ketua'");
      const { rows: [div] } = await pool.query(
        "insert into divisions (name, description, head_id) values ('IT', 'Divisi Teknologi Informasi', $1) on conflict (name) do update set head_id = excluded.head_id returning id",
        [ketua.id]
      );
      for (const [namaDiv, deskripsi] of DIVISI_LAIN) {
        await pool.query(
          'insert into divisions (name, description) values ($1, $2) on conflict (name) do update set description = excluded.description',
          [namaDiv, deskripsi]
        );
      }
      const { rows: [divHrd] } = await pool.query("select id from divisions where name='HRD & GA'");
      await pool.query("update users set division_id=$1 where username in ('ketua','karyawan')", [div.id]);
      if (divHrd) await pool.query("update users set division_id=$1 where username='hrd'", [divHrd.id]);
      console.log(`Schema & seed PostgreSQL selesai. Password semua akun: ${PASSWORD_DEFAULT}`);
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
        'insert into users (username, email, password_hash, full_name, role) values (?, ?, ?, ?, ?) on conflict (username) do update set email = excluded.email, password_hash = excluded.password_hash, full_name = excluded.full_name, role = excluded.role'
      );
      for (const [u, e, n, r] of AKUN) {
        upsertUser.run(u, e, hash, n, r);
      }
      const ketua = db.prepare("select id from users where username='ketua'").get();
      const div = db
        .prepare(
          "insert into divisions (name, description, head_id) values ('IT', 'Divisi Teknologi Informasi', ?) on conflict (name) do update set head_id = excluded.head_id returning id"
        )
        .get(ketua.id);
      const upsertDiv = db.prepare(
        'insert into divisions (name, description) values (?, ?) on conflict (name) do update set description = excluded.description'
      );
      for (const [namaDiv, deskripsi] of DIVISI_LAIN) {
        upsertDiv.run(namaDiv, deskripsi);
      }
      const divHrd = db.prepare("select id from divisions where name='HRD & GA'").get();
      db.prepare("update users set division_id=? where username in ('ketua','karyawan')").run(div.id);
      if (divHrd) db.prepare("update users set division_id=? where username='hrd'").run(divHrd.id);
      console.log(`Schema & seed database lokal (cuti.db) selesai. Password semua akun: ${PASSWORD_DEFAULT}`);
    } finally {
      db.close();
    }
  }
})().catch((err) => {
  console.error('Gagal menjalankan seed:', err.message);
  process.exit(1);
});
