import pool from '../config/database.js';

// ===================== KATEGORI =====================

export const listCategories = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, description, sort_order FROM assessment_categories ORDER BY sort_order'
    );
    res.json({ categories: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const createCategory = async (req, res) => {
  const { name, description, sortOrder } = req.body || {};
  if (!name || String(name).trim() === '') {
    return res.status(400).json({ message: 'Nama kategori wajib diisi.' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO assessment_categories (name, description, sort_order) VALUES (?, ?, ?)',
      [name.trim(), description || null, sortOrder != null ? Number(sortOrder) : 0]
    );
    res.status(201).json({ message: 'Kategori dibuat.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, description, sortOrder } = req.body || {};
  try {
    const sets = [];
    const params = [];
    if (name !== undefined) { sets.push('name = ?'); params.push(String(name).trim()); }
    if (description !== undefined) { sets.push('description = ?'); params.push(description); }
    if (sortOrder !== undefined) { sets.push('sort_order = ?'); params.push(Number(sortOrder)); }
    if (!sets.length) return res.status(400).json({ message: 'Tidak ada perubahan.' });
    params.push(id);
    const [result] = await pool.query(`UPDATE assessment_categories SET ${sets.join(', ')} WHERE id = ?`, params);
    if (!result.affectedRows) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });
    res.json({ message: 'Kategori diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const deleteCategory = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM assessment_categories WHERE id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });
    res.json({ message: 'Kategori dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

// ===================== PERTANYAAN =====================

export const listQuestions = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT q.id, q.category_id, q.question_text, q.is_required, q.question_type,
              q.has_free_text, q.sort_order, c.name AS category_name
       FROM questions q
       LEFT JOIN assessment_categories c ON c.id = q.category_id
       ORDER BY q.sort_order`
    );
    res.json({ questions: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const createQuestion = async (req, res) => {
  const { categoryId, text, isRequired, type, hasFreeText, sortOrder } = req.body || {};
  if (!text || String(text).trim() === '') {
    return res.status(400).json({ message: 'Teks pertanyaan wajib diisi.' });
  }
  const qType = ['multiple_choice', 'text'].includes(type) ? type : 'multiple_choice';
  const qRequired = isRequired === 'required' ? 'required' : 'optional';
  try {
    const [result] = await pool.query(
      `INSERT INTO questions (category_id, question_text, is_required, question_type, has_free_text, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [categoryId || null, String(text).trim(), qRequired, qType, hasFreeText ? 1 : 0, sortOrder != null ? Number(sortOrder) : 0]
    );
    res.status(201).json({ message: 'Pertanyaan dibuat.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const updateQuestion = async (req, res) => {
  const { id } = req.params;
  const { categoryId, text, isRequired, type, hasFreeText, sortOrder } = req.body || {};
  try {
    const sets = [];
    const params = [];
    if (categoryId !== undefined) { sets.push('category_id = ?'); params.push(categoryId || null); }
    if (text !== undefined) { sets.push('question_text = ?'); params.push(String(text).trim()); }
    if (isRequired !== undefined) { sets.push('is_required = ?'); params.push(isRequired === 'required' ? 'required' : 'optional'); }
    if (type !== undefined) { sets.push('question_type = ?'); params.push(['multiple_choice','text'].includes(type) ? type : 'multiple_choice'); }
    if (hasFreeText !== undefined) { sets.push('has_free_text = ?'); params.push(hasFreeText ? 1 : 0); }
    if (sortOrder !== undefined) { sets.push('sort_order = ?'); params.push(Number(sortOrder)); }
    if (!sets.length) return res.status(400).json({ message: 'Tidak ada perubahan.' });
    params.push(id);
    const [result] = await pool.query(`UPDATE questions SET ${sets.join(', ')} WHERE id = ?`, params);
    if (!result.affectedRows) return res.status(404).json({ message: 'Pertanyaan tidak ditemukan.' });
    res.json({ message: 'Pertanyaan diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const deleteQuestion = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM questions WHERE id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Pertanyaan tidak ditemukan.' });
    res.json({ message: 'Pertanyaan dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

// ===================== PILIHAN JAWABAN =====================

export const listOptions = async (req, res) => {
  const { questionId } = req.query;
  try {
    let sql = 'SELECT id, question_id, option_text, sort_order FROM answer_options';
    const params = [];
    if (questionId) {
      sql += ' WHERE question_id = ?';
      params.push(Number(questionId));
    }
    sql += ' ORDER BY sort_order';
    const [rows] = await pool.query(sql, params);
    res.json({ options: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const createOption = async (req, res) => {
  const { questionId, text, sortOrder } = req.body || {};
  if (!questionId || !text || String(text).trim() === '') {
    return res.status(400).json({ message: 'questionId dan teks opsi wajib diisi.' });
  }
  try {
    const [q] = await pool.query('SELECT id FROM questions WHERE id = ?', [questionId]);
    if (!q.length) return res.status(404).json({ message: 'Pertanyaan tidak ditemukan.' });
    const [result] = await pool.query(
      'INSERT INTO answer_options (question_id, option_text, sort_order) VALUES (?, ?, ?)',
      [questionId, String(text).trim(), sortOrder != null ? Number(sortOrder) : 0]
    );
    res.status(201).json({ message: 'Opsi dibuat.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const updateOption = async (req, res) => {
  const { id } = req.params;
  const { text, sortOrder } = req.body || {};
  try {
    const sets = [];
    const params = [];
    if (text !== undefined) { sets.push('option_text = ?'); params.push(String(text).trim()); }
    if (sortOrder !== undefined) { sets.push('sort_order = ?'); params.push(Number(sortOrder)); }
    if (!sets.length) return res.status(400).json({ message: 'Tidak ada perubahan.' });
    params.push(id);
    const [result] = await pool.query(`UPDATE answer_options SET ${sets.join(', ')} WHERE id = ?`, params);
    if (!result.affectedRows) return res.status(404).json({ message: 'Opsi tidak ditemukan.' });
    res.json({ message: 'Opsi diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export const deleteOption = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM answer_options WHERE id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Opsi tidak ditemukan.' });
    res.json({ message: 'Opsi dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};
