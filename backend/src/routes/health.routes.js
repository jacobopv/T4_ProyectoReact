import { Router } from 'express';
import { pool } from '../config/db.js';

const router = Router();

// GET /api/health -> comprueba que el servidor está vivo
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// GET /api/health/db -> comprueba que PostgreSQL responde
router.get('/db', async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT NOW() AS now');
    res.json({ status: 'ok', database: 'connected', serverTime: rows[0].now });
  } catch (error) {
    next(error);
  }
});

export default router;