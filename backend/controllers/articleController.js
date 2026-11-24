import pool from '../config/database.js';

const listArticles = async (req, res) => {
  const { q, category } = req.query;
  try {
    let sql = `
      SELECT a.id, a.title, a.url, a.source_name, a.author, a.published_at, a.category_id,
             ac.name AS category_name
      FROM articles a
      LEFT JOIN article_categories ac ON ac.id = a.category_id
      WHERE 1=1
    `;
    const params = [];
    if (q) {
      sql += ' AND (a.title LIKE ? OR a.source_name LIKE ? OR a.author LIKE ?)';
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    if (category) {
      sql += ' AND ac.id = ?';
      params.push(Number(category));
    }
    sql += ' ORDER BY a.published_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ articles: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const getArticle = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT a.id, a.title, a.url, a.source_name, a.author, a.published_at, a.category_id,
              ac.name AS category_name
       FROM articles a
       LEFT JOIN article_categories ac ON ac.id = a.category_id
       WHERE a.id = ?`,
      [id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Artikel tidak ditemukan.' });
    res.json({ article: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const listCategories = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name FROM article_categories ORDER BY name');
    res.json({ categories: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const createArticle = async (req, res) => {
  const { title, url, sourceName, author, categoryId } = req.body;
  if (!title || !url) {
    return res.status(400).json({ message: 'Judul dan URL wajib diisi.' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO articles (category_id, title, url, source_name, author) VALUES (?, ?, ?, ?, ?)',
      [categoryId || null, title, url, sourceName || null, author || 'Redaksi MindSpace']
    );
    res.status(201).json({ message: 'Artikel dibuat.', articleId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const updateArticle = async (req, res) => {
  const { id } = req.params;
  const { title, url, sourceName, author, categoryId } = req.body;
  try {
    const [result] = await pool.query(
      'UPDATE articles SET category_id = ?, title = ?, url = ?, source_name = ?, author = ? WHERE id = ?',
      [categoryId || null, title, url, sourceName, author, id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Artikel tidak ditemukan.' });
    res.json({ message: 'Artikel diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const deleteArticle = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM articles WHERE id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Artikel tidak ditemukan.' });
    res.json({ message: 'Artikel dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export { listArticles, getArticle, listCategories, createArticle, updateArticle, deleteArticle };
