// Conexión a PostgreSQL. Lee DATABASE_URL del archivo server/.env.
import pg from 'pg';

if (!process.env.DATABASE_URL) {
  console.error('Falta DATABASE_URL. Copia server/.env.example como server/.env y pon tus datos.');
  process.exit(1);
}

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

// Corre una función dentro de una transacción: si algo falla, no queda nada a medias.
export async function enTransaccion(trabajo) {
  const cliente = await pool.connect();
  try {
    await cliente.query('begin');
    const resultado = await trabajo(cliente);
    await cliente.query('commit');
    return resultado;
  } catch (error) {
    await cliente.query('rollback');
    throw error;
  } finally {
    cliente.release();
  }
}
