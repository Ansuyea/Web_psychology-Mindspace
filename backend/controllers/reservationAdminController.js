import pool from '../config/database.js';

// Daftar semua reservasi (admin)
export const listReservations = async (req, res) => {
  const { status, q } = req.query;
  try {
    let sql = `
      SELECT r.id, r.status, r.date, r.created_at,
             client.id AS client_id, client.name AS client_name, client.email AS client_email,
             psy.name AS psychologist_name,
             s.start_time, s.end_time
      FROM reservations r
      JOIN users client ON client.id = r.user_id
      JOIN psychologists p ON p.id = r.psychologist_id
      JOIN users psy ON psy.id = p.user_id
      JOIN schedules s ON s.id = r.schedule_id
      WHERE 1=1
    `;
    const params = [];
    if (status) {
      sql += ' AND r.status = ?';
      params.push(status);
    }
    if (q) {
      sql += ' AND (client.name LIKE ? OR psy.name LIKE ? OR client.email LIKE ?)';
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    sql += ' ORDER BY r.created_at DESC, r.id DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ reservations: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};
