import bcrypt from 'bcryptjs';
import pool from '../config/database.js';

const VALID_ROLES = ['user', 'psychologist', 'admin'];

// Daftar semua akun
export const listUsers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
              CASE WHEN p.id IS NULL THEN 0 ELSE 1 END AS is_psychologist_profile
       FROM users u
       LEFT JOIN psychologists p ON p.user_id = u.id
       ORDER BY u.created_at DESC, u.id DESC`
    );
    res.json({ users: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

// Buat akun baru (admin)
export const createUser = async (req, res) => {
  const { name, email, phone, password, role } = req.body || {};
  const r = role || 'user';
  if (!name || !email || !phone || !password) {
    return res.status(400).json({ message: 'Nama, email, nomor HP, dan password wajib diisi.' });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ message: 'Password minimal 8 karakter.' });
  }
  if (!VALID_ROLES.includes(r)) {
    return res.status(400).json({ message: 'Role tidak valid.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [existing] = await connection.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      await connection.rollback();
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await connection.query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), email.trim(), String(phone).trim(), hashed, r]
    );
    if (r === 'psychologist') {
      await connection.query('INSERT INTO psychologists (user_id) VALUES (?)', [result.insertId]);
    }
    await connection.commit();
    res.status(201).json({ message: 'Akun berhasil dibuat.', id: result.insertId });
  } catch (err) {
    await connection.rollback().catch(() => {});
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  } finally {
    connection.release();
  }
};

// Ubah role user
export const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body || {};
  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ message: 'Role tidak valid.' });
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [user] = await connection.query('SELECT id, role FROM users WHERE id = ?', [id]);
    if (!user.length) {
      await connection.rollback();
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }
    if (Number(id) === Number(req.user.id)) {
      await connection.rollback();
      return res.status(400).json({ message: 'Anda tidak dapat mengubah role akun sendiri.' });
    }
    const oldRole = user[0].role;
    if (oldRole !== 'psychologist' && role === 'psychologist') {
      await connection.query('INSERT INTO psychologists (user_id) VALUES (?)', [id]);
    } else if (oldRole === 'psychologist' && role !== 'psychologist') {
      await connection.query('DELETE FROM psychologists WHERE user_id = ?', [id]);
    }
    await connection.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    await connection.commit();
    res.json({ message: 'Role diperbarui.' });
  } catch (err) {
    await connection.rollback().catch(() => {});
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  } finally {
    connection.release();
  }
};

// Hapus akun
export const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    if (Number(id) === Number(req.user.id)) {
      return res.status(400).json({ message: 'Anda tidak dapat menghapus akun sendiri.' });
    }
    const [user] = await pool.query('SELECT id FROM users WHERE id = ?', [id]);
    if (!user.length) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ message: 'Akun berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};
