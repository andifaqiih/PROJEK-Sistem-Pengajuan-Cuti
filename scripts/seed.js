const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

async function seedWithRunner(execSchema, query) {
  const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
  await execSchema(schemaSql);

  const hash = await bcrypt.hash('password123', 10);
  const akun = [
    ['admin', 'admin@cuti.test', 'Admin Sistem', 'admin'],
    ['hrd', 'hrd@cuti.test', 'Siti HRD', 'hrd'],
    ['ketua', 'ketua@cuti.test', 'Budi Ketua', 'ketua'],
    ['karyawan', 'karyawan@cuti.test', 'Andi Karyawan', 'user'],
  ];
  for (const [u, e, n, r] of akun) {
    await query(
      'insert into users (username, email, password_hash, full_name, role) values ($1,$2,$3,$4,$5) on conflict (username) do nothing',
      [u, e, hash, n, r]
    );
  }
  const { rows: [ketua] } = await query("select id from users where username='ketua'");
  const { rows: [div] } = await query(
    "insert into divisions (name, description, head_id) values ('IT', 'Divisi Teknologi Informasi', $1) on conflict (name) do update set head_id = excluded.head_id returning id",
    [ketua.id]
  );
  await query("update users set division_id=$1 where username in ('ketua','karyawan')", [div.id]);
}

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

  if (isExternalPg) {
    await ensurePostgresDatabase(connectionString);
    const pool = new Pool({ connectionString });
    try {
      await seedWithRunner(
        (sql) => pool.query(sql),
        (text, params) => pool.query(text, params)
      );
      console.log('Schema & seed PostgreSQL selesai. Password semua akun: password123');
    } finally {
      await pool.end();
    }
  } else {
    const { PGlite } = await import('@electric-sql/pglite');
    const dataDir = path.join(__dirname, '..', '.pglite-data');
    const db = new PGlite(dataDir);
    await db.waitReady;
    try {
      await seedWithRunner(
        (sql) => db.exec(sql),
        (text, params) => db.query(text, params)
      );
      console.log('Schema & seed database lokal (.pglite-data) selesai. Password semua akun: password123');
    } finally {
      await db.close();
    }
  }
})().catch((err) => {
  console.error('Gagal menjalankan seed:', err.message);
  process.exit(1);
});
