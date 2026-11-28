import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

const signToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export const register = async (req, res) => {
  const { name, email, phone, password } = req.body;
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
      [name.trim(), email.trim(), String(phone).trim(), hashed]
    );

    const token = signToken({ id: result.insertId, role: 'user' });
    res.status(201).json({
      message: 'Registrasi berhasil.',
      token,
      user: { id: result.insertId, name: name.trim(), email: email.trim(), phone: String(phone).trim(), role: 'user' },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, phone, password_hash, role FROM users WHERE email = ?',
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    const token = signToken(user);
    res.json({
      message: 'Login berhasil.',
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const logout = (req, res) => {
  res.json({ message: 'Logout berhasil.' });
};

export const me = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows.length) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }
    res.json({ user: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const updateMe = async (req, res) => {
  const { name, phone, currentPassword, newPassword } = req.body || {};
  try {
    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }

    const sets = [];
    const params = [];

    const newName = name !== undefined ? String(name).trim() : null;
    if (newName !== null) {
      if (newName === '') {
        return res.status(400).json({ message: 'Nama tidak boleh kosong.' });
      }
      sets.push('name = ?');
      params.push(newName);
    }

    const newPhone = phone !== undefined ? String(phone).trim() : null;
    if (newPhone !== null) {
      const digits = newPhone.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 13) {
        return res.status(400).json({ message: 'Nomor HP harus 10-13 digit.' });
      }
      sets.push('phone = ?');
      params.push(newPhone);
    }

    if (newPassword !== undefined && newPassword !== null && String(newPassword) !== '') {
      const newPass = String(newPassword);
      if (newPass.length < 8) {
        return res.status(400).json({ message: 'Password baru minimal 8 karakter.' });
      }
      if (!currentPassword) {
        return res.status(400).json({ message: 'Password saat ini wajib diisi untuk mengganti password.' });
      }
      const match = await bcrypt.compare(currentPassword, rows[0].password_hash);
      if (!match) {
        return res.status(400).json({ message: 'Password saat ini salah.' });
      }
      sets.push('password_hash = ?');
      params.push(await bcrypt.hash(newPass, 10));
    }

    if (!sets.length) {
      return res.status(400).json({ message: 'Tidak ada perubahan yang dikirim.' });
    }

    params.push(req.user.id);
    await pool.query(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, params);

    const [updated] = await pool.query(
      'SELECT id, name, email, phone, role FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json({ message: 'Profil diperbarui.', user: updated[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};
