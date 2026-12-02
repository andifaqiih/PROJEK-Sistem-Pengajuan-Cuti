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
        ['admin', 'admin@cuti.test', 'Admin Sistem', 'admin'],
        ['hrd', 'hrd@cuti.test', 'Siti HRD', 'hrd'],
        ['ketua', 'ketua@cuti.test', 'Budi Ketua', 'ketua'],
        ['karyawan', 'karyawan@cuti.test', 'Andi Karyawan', 'user'],
      ];
      const insUser = db.prepare(
        'insert or ignore into users (username, email, password_hash, full_name, role) values (?, ?, ?, ?, ?)'
      );
      for (const [u, e, n, r] of akun) {
        insUser.run(u, e, hash, n, r);
      }
      const ketua = db.prepare("select id from users where username='ketua'").get();
      const div = db
        .prepare(
          "insert into divisions (name, description, head_id) values ('IT', 'Divisi Teknologi Informasi', ?) on conflict (name) do update set head_id = excluded.head_id returning id"
        )
        .get(ketua.id);
      const divisiLain = [
        ['HRD & GA', 'Divisi Sumber Daya Manusia dan Umum'],
        ['Keuangan', 'Divisi Keuangan, Akuntansi, dan Perpajakan'],
        ['Pemasaran', 'Divisi Pemasaran, Penjualan, dan Hubungan Pelanggan'],
        ['Operasional', 'Divisi Operasional, Produksi, dan Logistik'],
        ['Legal & Kepatuhan', 'Divisi Hukum, Regulasi, dan Kepatuhan Perusahaan'],
        ['Riset & Pengembangan', 'Divisi Inovasi Produk dan Pengembangan Bisnis'],
      ];
      const insDiv = db.prepare(
        'insert into divisions (name, description) values (?, ?) on conflict (name) do update set description = excluded.description'
      );
      for (const [namaDiv, deskripsi] of divisiLain) {
        insDiv.run(namaDiv, deskripsi);
      }
      const divHrd = db.prepare("select id from divisions where name='HRD & GA'").get();
      db.prepare("update users set division_id=? where username in ('ketua','karyawan')").run(div.id);
      if (divHrd) db.prepare("update users set division_id=? where username='hrd'").run(divHrd.id);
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
