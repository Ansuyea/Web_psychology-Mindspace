import { Router } from 'express';
import pool from '../config/database.js';

const router = Router();

router.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'terhubung' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'tidak terhubung', message: err.message });
  }
});

export default router;
