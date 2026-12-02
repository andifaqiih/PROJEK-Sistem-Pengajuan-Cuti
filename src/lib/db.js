import path from 'path';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Pool, types } = pg;
types.setTypeParser(1082, (v) => v);             // date -> string 'YYYY-MM-DD'
types.setTypeParser(1184, (v) => v);             // timestamptz -> string
types.setTypeParser(1700, (v) => parseFloat(v)); // numeric -> number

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

const g = globalThis;

function useExternalPostgres() {
  const url = (process.env.DATABASE_URL || '').trim();
  return url.startsWith('postgres://') || url.startsWith('postgresql://');
}

function getPool() {
  if (!g.__cutiPool) {
    g.__cutiPool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return g.__cutiPool;
}

function getSqlite() {
  if (!g.__cutiSqlite) {
    const { DatabaseSync } = require('node:sqlite');
    const dbPath = path.join(process.cwd(), 'cuti.db');
    const db = new DatabaseSync(dbPath);
    db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    db.exec(SQLITE_SCHEMA);

    const row = db.prepare('select count(*) as total from users').get();
    if (Number(row.total) === 0) {
      const hash = bcrypt.hashSync('057', 10);
      const akun = [
        ['admin', 'admin@cuti.test', 'Admin Sistem', 'admin', null],
        ['ketua', 'ketua@cuti.test', 'Budi Ketua', 'ketua', 'IT'],
        ['karyawan', 'karyawan@cuti.test', 'Andi Karyawan', 'user', 'IT'],
        ['fajar.it', 'fajar.it@cuti.test', 'Fajar Nugroho', 'user', 'IT'],
        ['hrd', 'hrd@cuti.test', 'Siti HRD', 'hrd', 'HRD & GA'],
        ['ketua.hrd', 'ketua.hrd@cuti.test', 'Hendra Wijaya', 'ketua', 'HRD & GA'],
        ['nadia.hrd', 'nadia.hrd@cuti.test', 'Nadia Putri', 'user', 'HRD & GA'],
        ['ketua.keuangan', 'ketua.keuangan@cuti.test', 'Dewi Lestari', 'ketua', 'Keuangan'],
        ['rizky.keuangan', 'rizky.keuangan@cuti.test', 'Rizky Pratama', 'user', 'Keuangan'],
        ['sari.keuangan', 'sari.keuangan@cuti.test', 'Sari Wulandari', 'user', 'Keuangan'],
        ['ketua.pemasaran', 'ketua.pemasaran@cuti.test', 'Dimas Saputra', 'ketua', 'Pemasaran'],
        ['ayu.pemasaran', 'ayu.pemasaran@cuti.test', 'Ayu Kartika', 'user', 'Pemasaran'],
        ['bagas.pemasaran', 'bagas.pemasaran@cuti.test', 'Bagas Ramadhan', 'user', 'Pemasaran'],
        ['ketua.operasional', 'ketua.operasional@cuti.test', 'Eko Prasetyo', 'ketua', 'Operasional'],
        ['wahyu.operasional', 'wahyu.operasional@cuti.test', 'Wahyu Hidayat', 'user', 'Operasional'],
        ['intan.operasional', 'intan.operasional@cuti.test', 'Intan Permata', 'user', 'Operasional'],
        ['ketua.legal', 'ketua.legal@cuti.test', 'Ratna Kusuma', 'ketua', 'Legal & Kepatuhan'],
        ['arif.legal', 'arif.legal@cuti.test', 'Arif Budiman', 'user', 'Legal & Kepatuhan'],
        ['melisa.legal', 'melisa.legal@cuti.test', 'Melisa Anggraini', 'user', 'Legal & Kepatuhan'],
        ['ketua.rnd', 'ketua.rnd@cuti.test', 'Reza Mahendra', 'ketua', 'Riset & Pengembangan'],
        ['tiara.rnd', 'tiara.rnd@cuti.test', 'Tiara Safitri', 'user', 'Riset & Pengembangan'],
        ['ilham.rnd', 'ilham.rnd@cuti.test', 'Ilham Fauzi', 'user', 'Riset & Pengembangan'],
      ];
      const divisi = [
        ['IT', 'Divisi Teknologi Informasi', 'ketua'],
        ['HRD & GA', 'Divisi Sumber Daya Manusia dan Umum', 'ketua.hrd'],
        ['Keuangan', 'Divisi Keuangan, Akuntansi, dan Perpajakan', 'ketua.keuangan'],
        ['Pemasaran', 'Divisi Pemasaran, Penjualan, dan Hubungan Pelanggan', 'ketua.pemasaran'],
        ['Operasional', 'Divisi Operasional, Produksi, dan Logistik', 'ketua.operasional'],
        ['Legal & Kepatuhan', 'Divisi Hukum, Regulasi, dan Kepatuhan Perusahaan', 'ketua.legal'],
        ['Riset & Pengembangan', 'Divisi Inovasi Produk dan Pengembangan Bisnis', 'ketua.rnd'],
      ];
      const insUser = db.prepare(
        'insert into users (username, email, password_hash, full_name, role) values (?, ?, ?, ?, ?) on conflict (username) do update set full_name = excluded.full_name returning id'
      );
      const userIds = {};
      for (const [u, e, n, r] of akun) {
        userIds[u] = insUser.get(u, e, hash, n, r).id;
      }
      const insDiv = db.prepare(
        'insert into divisions (name, description, head_id) values (?, ?, ?) on conflict (name) do update set description = excluded.description, head_id = excluded.head_id returning id'
      );
      const divIds = {};
      for (const [namaDiv, deskripsi, headUser] of divisi) {
        divIds[namaDiv] = insDiv.get(namaDiv, deskripsi, headUser ? userIds[headUser] : null).id;
      }
      const setDiv = db.prepare('update users set division_id=? where username=?');
      for (const [u, , , , namaDiv] of akun) {
        if (namaDiv && divIds[namaDiv]) setDiv.run(divIds[namaDiv], u);
      }
    }

    g.__cutiSqlite = db;
  }
  return g.__cutiSqlite;
}

function querySqlite(text, params = []) {
  const db = getSqlite();
  const sql = text.replace(/\$(\d+)/g, '?$1');
  const bound = (params || []).map((p) => {
    if (typeof p === 'boolean') return p ? 1 : 0;
    if (p === undefined) return null;
    return p;
  });

  const stmt = db.prepare(sql);
  const returnsRows = /^\s*(select|with)\b/i.test(sql) || /\breturning\b/i.test(sql);
  if (returnsRows) {
    const rows = stmt.all(...bound).map((r) => ({ ...r }));
    return { rows };
  }
  stmt.run(...bound);
  return { rows: [] };
}

export async function q(text, params) {
  if (useExternalPostgres()) {
    return getPool().query(text, params);
  }
  return querySqlite(text, params);
}
