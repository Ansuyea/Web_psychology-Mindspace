import bcrypt from 'bcryptjs';
import pool from '../config/database.js';

const signUpHash = async (password) => bcrypt.hash(password, 10);

// ---------- Psychologists (admin only) ----------

export const createPsychologist = async (req, res) => {
  const { name, email, phone, password, bio, license_no, service_area_ids } = req.body || {};
  if (!name || !email || !phone || !password) {
    return res.status(400).json({ message: 'Nama, email, nomor HP, dan password wajib diisi.' });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ message: 'Password minimal 8 karakter.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      await connection.rollback();
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }

    const hashed = await signUpHash(password);
    const [userResult] = await connection.query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), email.trim(), String(phone).trim(), hashed, 'psychologist']
    );
    const userId = userResult.insertId;

    const [psyResult] = await connection.query(
      'INSERT INTO psychologists (user_id, bio, license_no) VALUES (?, ?, ?)',
      [userId, bio || null, license_no || null]
    );
    const psychologistId = psyResult.insertId;

    if (Array.isArray(service_area_ids) && service_area_ids.length) {
      const values = service_area_ids.map((aid) => [psychologistId, aid]);
      await connection.query(
        'INSERT INTO psychologist_service_areas (psychologist_id, service_area_id) VALUES ?',
        [values]
      );
    }

    await connection.commit();
    res.status(201).json({
      message: 'Psikolog berhasil ditambahkan.',
      psychologist: { id: psychologistId, user_id: userId, name, email, phone, bio, license_no },
    });
  } catch (err) {
    await connection.rollback().catch(() => {});
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  } finally {
    connection.release();
  }
};

export const updatePsychologist = async (req, res) => {
  const { id } = req.params;
  const { bio, license_no } = req.body || {};
  try {
    const [psy] = await pool.query('SELECT id FROM psychologists WHERE id = ?', [id]);
    if (!psy.length) {
      return res.status(404).json({ message: 'Psikolog tidak ditemukan.' });
    }

    const sets = [];
    const params = [];
    if (bio !== undefined) { sets.push('bio = ?'); params.push(bio); }
    if (license_no !== undefined) { sets.push('license_no = ?'); params.push(license_no); }
    if (!sets.length) {
      return res.status(400).json({ message: 'Tidak ada perubahan yang dikirim.' });
    }
    params.push(id);
    await pool.query(`UPDATE psychologists SET ${sets.join(', ')} WHERE id = ?`, params);

    res.json({ message: 'Profil psikolog diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const deletePsychologist = async (req, res) => {
  const { id } = req.params;
  try {
    const [psy] = await pool.query('SELECT user_id FROM psychologists WHERE id = ?', [id]);
    if (!psy.length) {
      return res.status(404).json({ message: 'Psikolog tidak ditemukan.' });
    }

    await pool.query('DELETE FROM psychologists WHERE id = ?', [id]);
    await pool.query('DELETE FROM users WHERE id = ? AND role = ?', [psy[0].user_id, 'psychologist']);

    res.json({ message: 'Psikolog berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

// ---------- Service Areas (admin only) ----------

export const createServiceArea = async (req, res) => {
  const { name, description } = req.body || {};
  if (!name || String(name).trim() === '') {
    return res.status(400).json({ message: 'Nama bidang keahlian wajib diisi.' });
  }
  try {
    const [existing] = await pool.query('SELECT id FROM service_areas WHERE LOWER(name) = LOWER(?)', [name.trim()]);
    if (existing.length) {
      return res.status(409).json({ message: 'Bidang keahlian sudah ada.' });
    }
    const [result] = await pool.query(
      'INSERT INTO service_areas (name, description) VALUES (?, ?)',
      [name.trim(), description || null]
    );
    res.status(201).json({ message: 'Bidang keahlian berhasil ditambahkan.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const updateServiceArea = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body || {};
  try {
    const [sa] = await pool.query('SELECT id FROM service_areas WHERE id = ?', [id]);
    if (!sa.length) {
      return res.status(404).json({ message: 'Bidang keahlian tidak ditemukan.' });
    }
    const sets = [];
    const params = [];
    if (name !== undefined) { sets.push('name = ?'); params.push(name.trim()); }
    if (description !== undefined) { sets.push('description = ?'); params.push(description); }
    if (!sets.length) {
      return res.status(400).json({ message: 'Tidak ada perubahan yang dikirim.' });
    }
    params.push(id);
    await pool.query(`UPDATE service_areas SET ${sets.join(', ')} WHERE id = ?`, params);
    res.json({ message: 'Bidang keahlian diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const deleteServiceArea = async (req, res) => {
  const { id } = req.params;
  try {
    const [links] = await pool.query('SELECT id FROM psychologist_service_areas WHERE service_area_id = ? LIMIT 1', [id]);
    if (links.length) {
      return res.status(400).json({ message: 'Bidang keahlian masih digunakan oleh psikolog.' });
    }
    await pool.query('DELETE FROM service_areas WHERE id = ?', [id]);
    res.json({ message: 'Bidang keahlian berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

// ---------- Schedules ----------

export const createSchedule = async (req, res) => {
  const { day_offset, date, start_time, end_time, status = 'available' } = req.body || {};
  if (day_offset === undefined || !start_time || !end_time) {
    return res.status(400).json({ message: 'day_offset, start_time, dan end_time wajib diisi.' });
  }

  let psychologistId = req.body.psychologist_id;
  if (req.user.role !== 'admin') {
    const [psy] = await pool.query('SELECT id FROM psychologists WHERE user_id = ?', [req.user.id]);
    if (!psy.length) {
      return res.status(404).json({ message: 'Profil psikolog tidak ditemukan.' });
    }
    psychologistId = psy[0].id;
  } else if (!psychologistId) {
    return res.status(400).json({ message: 'psychologist_id wajib diisi untuk admin.' });
  }

  try {
    const [psy] = await pool.query('SELECT id FROM psychologists WHERE id = ?', [psychologistId]);
    if (!psy.length) {
      return res.status(404).json({ message: 'Psikolog tidak ditemukan.' });
    }
    const [result] = await pool.query(
      'INSERT INTO schedules (psychologist_id, day_offset, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?)',
      [psychologistId, Number(day_offset), date || null, start_time, end_time, status]
    );
    res.status(201).json({ message: 'Jadwal berhasil ditambahkan.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const updateSchedule = async (req, res) => {
  const { id } = req.params;
  const { day_offset, date, start_time, end_time, status } = req.body || {};
  try {
    const [sch] = await pool.query('SELECT id, psychologist_id FROM schedules WHERE id = ?', [id]);
    if (!sch.length) {
      return res.status(404).json({ message: 'Jadwal tidak ditemukan.' });
    }

    if (req.user.role !== 'admin') {
      const [psy] = await pool.query('SELECT id FROM psychologists WHERE user_id = ?', [req.user.id]);
      if (!psy.length || psy[0].id !== sch[0].psychologist_id) {
        return res.status(403).json({ message: 'Anda hanya dapat mengubah jadwal milik sendiri.' });
      }
    }

    const sets = [];
    const params = [];
    if (day_offset !== undefined) { sets.push('day_offset = ?'); params.push(Number(day_offset)); }
    if (date !== undefined) { sets.push('date = ?'); params.push(date); }
    if (start_time !== undefined) { sets.push('start_time = ?'); params.push(start_time); }
    if (end_time !== undefined) { sets.push('end_time = ?'); params.push(end_time); }
    if (status !== undefined) { sets.push('status = ?'); params.push(status); }
    if (!sets.length) {
      return res.status(400).json({ message: 'Tidak ada perubahan yang dikirim.' });
    }
    params.push(id);
    await pool.query(`UPDATE schedules SET ${sets.join(', ')} WHERE id = ?`, params);
    res.json({ message: 'Jadwal diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const deleteSchedule = async (req, res) => {
  const { id } = req.params;
  try {
    const [sch] = await pool.query('SELECT id, psychologist_id FROM schedules WHERE id = ?', [id]);
    if (!sch.length) {
      return res.status(404).json({ message: 'Jadwal tidak ditemukan.' });
    }
    if (req.user.role !== 'admin') {
      const [psy] = await pool.query('SELECT id FROM psychologists WHERE user_id = ?', [req.user.id]);
      if (!psy.length || psy[0].id !== sch[0].psychologist_id) {
        return res.status(403).json({ message: 'Anda hanya dapat menghapus jadwal milik sendiri.' });
      }
    }
    await pool.query('DELETE FROM schedules WHERE id = ?', [id]);
    res.json({ message: 'Jadwal berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const getSchedulesByPsychologist = async (req, res) => {
  const { id } = req.params;
  try {
    if (req.user.role !== 'admin') {
      const [psy] = await pool.query('SELECT id FROM psychologists WHERE user_id = ?', [req.user.id]);
      if (!psy.length || psy[0].id !== Number(id)) {
        return res.status(403).json({ message: 'Anda hanya dapat melihat jadwal milik sendiri.' });
      }
    }
    const [rows] = await pool.query(
      `SELECT id, day_offset, date, start_time, end_time, status
       FROM schedules WHERE psychologist_id = ?
       ORDER BY day_offset, start_time`,
      [id]
    );
    res.json({ schedules: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

// ---------- Password Reset (admin only) ----------

export const resetPassword = async (req, res) => {
  const { userId } = req.params;
  const { new_password } = req.body || {};
  if (!new_password || String(new_password).length < 8) {
    return res.status(400).json({ message: 'Password baru minimal 8 karakter.' });
  }
  try {
    const [user] = await pool.query('SELECT id, role FROM users WHERE id = ?', [userId]);
    if (!user.length) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }
    const hashed = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashed, userId]);
    res.json({ message: 'Password berhasil direset.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};
