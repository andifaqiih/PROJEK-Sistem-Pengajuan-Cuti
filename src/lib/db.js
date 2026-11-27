import fs from 'fs';
import path from 'path';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Pool, types } = pg;
types.setTypeParser(1082, (v) => v);             // date -> string 'YYYY-MM-DD'
types.setTypeParser(1184, (v) => v);             // timestamptz -> string
types.setTypeParser(1700, (v) => parseFloat(v)); // numeric -> number

const PGLITE_PARSERS = {
  1082: (v) => v,
  1184: (v) => v,
  1700: (v) => parseFloat(v),
};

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

async function getPglite() {
  if (!g.__cutiPglitePromise) {
    g.__cutiPglitePromise = (async () => {
      const { PGlite } = await import('@electric-sql/pglite');
      const dataDir = path.join(process.cwd(), '.pglite-data');
      const db = new PGlite(dataDir);
      await db.waitReady;

      const schemaPath = path.join(process.cwd(), 'schema.sql');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await db.exec(schemaSql);

      const { rows: [{ total }] } = await db.query('select count(*)::int as total from users');
      if (Number(total) === 0) {
        const hash = await bcrypt.hash('password123', 10);
        const akun = [
          ['admin', 'admin@cuti.test', 'Admin Sistem', 'admin'],
          ['hrd', 'hrd@cuti.test', 'Siti HRD', 'hrd'],
          ['ketua', 'ketua@cuti.test', 'Budi Ketua', 'ketua'],
          ['karyawan', 'karyawan@cuti.test', 'Andi Karyawan', 'user'],
        ];
        for (const [u, e, n, r] of akun) {
          await db.query(
            'insert into users (username, email, password_hash, full_name, role) values ($1,$2,$3,$4,$5) on conflict (username) do nothing',
            [u, e, hash, n, r]
          );
        }
        const { rows: [ketua] } = await db.query("select id from users where username='ketua'");
        const { rows: [div] } = await db.query(
          "insert into divisions (name, description, head_id) values ('IT', 'Divisi Teknologi Informasi', $1) on conflict (name) do update set head_id = excluded.head_id returning id",
          [ketua.id]
        );
        await db.query("update users set division_id=$1 where username in ('ketua','karyawan')", [div.id]);
      }

      return db;
    })();
  }
  return g.__cutiPglitePromise;
}

export async function q(text, params) {
  if (useExternalPostgres()) {
    return getPool().query(text, params);
  }
  const db = await getPglite();
  return db.query(text, params, { parsers: PGLITE_PARSERS });
}
