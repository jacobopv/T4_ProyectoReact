import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

// El pool mantiene conexiones abiertas y las reutiliza entre peticiones.
// Si DATABASE_URL trae ?sslmode=require (Neon), pg activa SSL automáticamente.
export const pool = new Pool({ connectionString: env.databaseUrl });

// Evita que el servidor se caiga si la BD cierra una conexión inactiva.
pool.on('error', (error) => {
  console.error('Error inesperado en el pool de PostgreSQL:', error.message);
});

export const testConnection = async () => {
  if (!env.databaseUrl) {
    throw new Error('Falta la variable DATABASE_URL en el archivo .env');
  }
  const { rows } = await pool.query('SELECT NOW() AS now');
  console.log(`✅ Conectado a PostgreSQL (hora del servidor: ${rows[0].now.toISOString()})`);
};