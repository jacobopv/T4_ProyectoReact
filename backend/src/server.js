import app from './app.js';
import { env } from './config/env.js';
import { testConnection } from './config/db.js';

const start = async () => {
  try {
    await testConnection();
    app.listen(env.port, () => {
      console.log(`🚀 Servidor escuchando en http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('❌ No se pudo iniciar el servidor:', error.message);
    process.exit(1);
  }
};

start();