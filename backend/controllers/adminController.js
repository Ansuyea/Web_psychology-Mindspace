import pool from '../config/database.js';

const getStats = async (req, res) => {
  try {
    const [users] = await pool.query('SELECT COUNT(*) AS total FROM users');
    const [psychologists] = await pool.query('SELECT COUNT(*) AS total FROM psychologists');
    const [reservations] = await pool.query('SELECT COUNT(*) AS total FROM reservations');
    const [articles] = await pool.query('SELECT COUNT(*) AS total FROM articles');
    const [assessments] = await pool.query('SELECT COUNT(*) AS total FROM assessment_attempts');

    res.json({
      stats: {
        users: users[0].total,
        psychologists: psychologists[0].total,
        reservations: reservations[0].total,
        articles: articles[0].total,
        assessments: assessments[0].total,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export { getStats };
