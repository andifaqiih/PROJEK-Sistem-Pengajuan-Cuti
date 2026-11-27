const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

async function ensureDatabase(connectionString) {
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
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('Error: DATABASE_URL belum diatur di file .env');
    process.exit(1);
  }

  await ensureDatabase(connectionString);

  const pool = new Pool({ connectionString });
  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
    await pool.query(schemaSql);

    const hash = await bcrypt.hash('password123', 10);
    const akun = [
      ['admin', 'admin@cuti.test', 'Admin Sistem', 'admin'],
      ['hrd', 'hrd@cuti.test', 'Siti HRD', 'hrd'],
      ['ketua', 'ketua@cuti.test', 'Budi Ketua', 'ketua'],
      ['karyawan', 'karyawan@cuti.test', 'Andi Karyawan', 'user'],
    ];
    for (const [u, e, n, r] of akun) {
      await pool.query(
        'insert into users (username, email, password_hash, full_name, role) values ($1,$2,$3,$4,$5) on conflict (username) do nothing',
        [u, e, hash, n, r]
      );
    }
    const { rows: [ketua] } = await pool.query("select id from users where username='ketua'");
    const { rows: [div] } = await pool.query(
      "insert into divisions (name, description, head_id) values ('IT', 'Divisi Teknologi Informasi', $1) on conflict (name) do update set head_id = excluded.head_id returning id",
      [ketua.id]
    );
    await pool.query("update users set division_id=$1 where username in ('ketua','karyawan')", [div.id]);
    console.log('Schema & seed selesai. Password semua akun: password123');
  } finally {
    await pool.end();
  }
})().catch((err) => {
  console.error('Gagal menjalankan seed:', err.message);
  process.exit(1);
});
