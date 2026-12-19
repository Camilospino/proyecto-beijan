// Crea las tablas que falten (server/db/esquema.sql). No borra datos.
import { readFile } from 'node:fs/promises';
import { pool } from '../lib/db.mjs';

const sql = await readFile(new URL('../db/esquema.sql', import.meta.url), 'utf8');

try {
  await pool.query(sql);
  const { rows } = await pool.query(
    `select table_name from information_schema.tables
     where table_schema = 'public' order by table_name`,
  );
  console.log(`Esquema listo. Tablas: ${rows.map((r) => r.table_name).join(', ')}`);
} catch (error) {
  console.error('No se pudo aplicar el esquema:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
