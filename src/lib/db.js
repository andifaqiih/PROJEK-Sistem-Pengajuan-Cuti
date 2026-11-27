import pg from 'pg';

const { Pool, types } = pg;
types.setTypeParser(1082, (v) => v);     // date -> string 'YYYY-MM-DD'
types.setTypeParser(1184, (v) => v);     // timestamptz -> string
types.setTypeParser(1700, (v) => parseFloat(v)); // numeric -> number

const g = globalThis;
const pool = g.__cutiPool ?? new Pool({ connectionString: process.env.DATABASE_URL });
if (process.env.NODE_ENV !== 'production') g.__cutiPool = pool;

export const q = (text, params) => pool.query(text, params);
