import pool from '../config/database.js';

const getMyMoods = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, mood_value, note, logged_at FROM mood_logs
       WHERE user_id = ? ORDER BY logged_at DESC LIMIT 30`,
      [req.user.id]
    );
    res.json({ moods: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const upsertTodayMood = async (req, res) => {
  const { value, note } = req.body || {};
  const v = Number(value);
  if (!Number.isInteger(v) || v < 0 || v > 4) {
    return res.status(400).json({ message: 'Nilai mood harus antara 0-4.' });
  }

  const today = new Date().toISOString().slice(0, 10);
  try {
    await pool.query(
      `INSERT INTO mood_logs (user_id, mood_value, note, logged_at)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE mood_value = VALUES(mood_value), note = VALUES(note)`,
      [req.user.id, v, note != null ? String(note).trim() : null, today]
    );

    const [rows] = await pool.query(
      'SELECT id, mood_value, note, logged_at FROM mood_logs WHERE user_id = ? AND logged_at = ?',
      [req.user.id, today]
    );

    res.json({ message: 'Mood tersimpan.', mood: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export { getMyMoods, upsertTodayMood };
