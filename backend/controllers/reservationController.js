import pool from '../config/database.js';
import { sendMail, buildReservationEmail } from '../services/emailService.js';

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// Kirim email reservasi (async, tanpa memblokir respons; kegagalan dicatat)
const notifyReservation = async (userId, reservationId, status) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.email,
              u.name AS user_name,
              psy.name AS psychologist_name,
              r.date, s.start_time, s.end_time
       FROM reservations r
       JOIN users u ON u.id = r.user_id
       JOIN psychologists p ON p.id = r.psychologist_id
       JOIN users psy ON psy.id = p.user_id
       JOIN schedules s ON s.id = r.schedule_id
       WHERE r.id = ? AND r.user_id = ?`,
      [reservationId, userId]
    );
    if (!rows.length) return;
    const r = rows[0];
    const mail = buildReservationEmail({
      to: r.email,
      psychologistName: r.psychologist_name,
      date: fmtDate(r.date),
      startTime: r.start_time.slice(0, 5),
      endTime: r.end_time.slice(0, 5),
      status,
    });
    await sendMail(mail);
  } catch (err) {
    console.error('[notifyReservation]', err.message);
  }
};

const getSchedules = async (req, res) => {
  const psychologistId = req.query.psychologist_id ? Number(req.query.psychologist_id) : null;
  try {
    let rows;
    const selectSQL = `
      SELECT id, psychologist_id,
             DATE_ADD(CURDATE(), INTERVAL day_offset DAY) AS date,
             start_time, end_time, status
      FROM schedules
      WHERE status = 'available' AND day_offset >= 0
    `;
    if (psychologistId) {
      [rows] = await pool.query(selectSQL + ' AND psychologist_id = ? ORDER BY date, start_time', [psychologistId]);
    } else {
      [rows] = await pool.query(selectSQL + ' ORDER BY date, start_time');
    }
    res.json({ schedules: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const createReservation = async (req, res) => {
  const { scheduleId } = req.body;
  if (!scheduleId) {
    return res.status(400).json({ message: 'Slot jadwal wajib dipilih.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [slots] = await connection.query(
      `SELECT id, psychologist_id, status,
              DATE_ADD(CURDATE(), INTERVAL day_offset DAY) AS date
       FROM schedules WHERE id = ? FOR UPDATE`,
      [scheduleId]
    );
    if (!slots.length || slots[0].status !== 'available') {
      await connection.rollback();
      return res.status(409).json({ message: 'Slot tidak tersedia atau sudah dipesan.' });
    }

    const [result] = await connection.query(
      'INSERT INTO reservations (user_id, schedule_id, psychologist_id, date) VALUES (?, ?, ?, ?)',
      [req.user.id, scheduleId, slots[0].psychologist_id, slots[0].date]
    );

    await connection.query(
      "UPDATE schedules SET status = 'booked' WHERE id = ?",
      [scheduleId]
    );

    await connection.commit();
    // Kirim email (async, tidak memblokir respons)
    notifyReservation(req.user.id, result.insertId, 'pending');
    res.status(201).json({
      message: 'Reservasi berhasil dibuat.',
      reservationId: result.insertId,
    });
  } catch (err) {
    await connection.rollback().catch(() => {});
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Slot sudah dipesan (double booking ditolak).' });
    }
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  } finally {
    connection.release();
  }
};

const getMyReservations = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.id, r.status, r.created_at,
              u.name AS psychologist_name,
              r.date, s.start_time, s.end_time
       FROM reservations r
       JOIN psychologists p ON p.id = r.psychologist_id
       JOIN users u ON u.id = p.user_id
       JOIN schedules s ON s.id = r.schedule_id
       WHERE r.user_id = ?
       ORDER BY r.date DESC, s.start_time DESC`,
      [req.user.id]
    );
    res.json({ reservations: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const cancelReservation = async (req, res) => {
  const { id } = req.params;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      'SELECT id, schedule_id, status FROM reservations WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (!rows.length) {
      await connection.rollback();
      return res.status(404).json({ message: 'Reservasi tidak ditemukan.' });
    }
    if (rows[0].status === 'cancelled') {
      await connection.rollback();
      return res.status(400).json({ message: 'Reservasi sudah dibatalkan.' });
    }

    await connection.query(
      "UPDATE reservations SET status = 'cancelled' WHERE id = ?",
      [id]
    );
    await connection.query(
      "UPDATE schedules SET status = 'available' WHERE id = ?",
      [rows[0].schedule_id]
    );

    await connection.commit();
    notifyReservation(req.user.id, id, 'cancelled');
    res.json({ message: 'Reservasi dibatalkan.' });
  } catch (err) {
    await connection.rollback().catch(() => {});
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  } finally {
    connection.release();
  }
};

const STATUS_TRANSITIONS = {
  pending: ['confirmed', 'completed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

// Ubah status reservasi (psikolog pemilik / admin)
const updateReservationStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  if (!status || !Object.prototype.hasOwnProperty.call(STATUS_TRANSITIONS, status)) {
    return res.status(400).json({ message: 'Status tidak valid.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      'SELECT id, user_id, schedule_id, psychologist_id, status FROM reservations WHERE id = ?',
      [id]
    );
    if (!rows.length) {
      await connection.rollback();
      return res.status(404).json({ message: 'Reservasi tidak ditemukan.' });
    }
    const r = rows[0];

    if (req.user.role !== 'admin') {
      const [psy] = await connection.query(
        'SELECT id FROM psychologists WHERE user_id = ?',
        [req.user.id]
      );
      if (!psy.length || psy[0].id !== r.psychologist_id) {
        await connection.rollback();
        return res.status(403).json({ message: 'Anda tidak berhak mengubah status reservasi ini.' });
      }
    }

    if (!STATUS_TRANSITIONS[r.status].includes(status)) {
      await connection.rollback();
      return res.status(400).json({ message: `Status tidak dapat diubah dari '${r.status}' menjadi '${status}'.` });
    }

    await connection.query('UPDATE reservations SET status = ? WHERE id = ?', [status, id]);
    if (status === 'cancelled') {
      await connection.query("UPDATE schedules SET status = 'available' WHERE id = ?", [r.schedule_id]);
    }

    await connection.commit();
    notifyReservation(r.user_id, id, status);
    res.json({ message: 'Status reservasi diperbarui.', status });
  } catch (err) {
    await connection.rollback().catch(() => {});
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  } finally {
    connection.release();
  }
};

export { getSchedules, createReservation, getMyReservations, cancelReservation, updateReservationStatus };
