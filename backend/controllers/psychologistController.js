import pool from '../config/database.js';

// Alias: kategori asesmen → nama area layanan (jika tidak sama persis)
const CATEGORY_AREA_ALIAS = {
  'percintaan': 'Hubungan',
  'pendidikan': 'Akademik',
  'kepercayaan diri': 'Mood',
  'lainnya': 'Konsultasi umum',
};

const resolveServiceAreaIds = async (categoryId) => {
  const [cats] = await pool.query(
    'SELECT name FROM assessment_categories WHERE id = ?',
    [categoryId]
  );
  if (!cats.length) return [];

  const catName = cats[0].name;
  const areaName = CATEGORY_AREA_ALIAS[catName.toLowerCase()] || catName;

  const [areas] = await pool.query(
    'SELECT id FROM service_areas WHERE LOWER(name) = LOWER(?)',
    [areaName]
  );
  return areas.map((a) => a.id);
};

const getPsychologists = async (req, res) => {
  const categoryId = req.query.category_id ? Number(req.query.category_id) : null;
  try {
    const [rows] = await pool.query(
      `SELECT p.id, p.user_id AS userId, u.name, p.bio, p.license_no,
              COALESCE(GROUP_CONCAT(sa.name ORDER BY sa.name SEPARATOR '||'), '') AS areas
       FROM psychologists p
       JOIN users u ON u.id = p.user_id
       LEFT JOIN psychologist_service_areas psa ON psa.psychologist_id = p.id
       LEFT JOIN service_areas sa ON sa.id = psa.service_area_id
       GROUP BY p.id, p.user_id, u.name, p.bio, p.license_no
       ORDER BY u.name`
    );

    const [areaLinks] = await pool.query(
      `SELECT psa.psychologist_id AS psychologistId, sa.id AS areaId, sa.name AS areaName
       FROM psychologist_service_areas psa
       JOIN service_areas sa ON sa.id = psa.service_area_id`
    );

    const areaByPsych = {};
    for (const link of areaLinks) {
      if (!areaByPsych[link.psychologistId]) areaByPsych[link.psychologistId] = [];
      areaByPsych[link.psychologistId].push({ id: link.areaId, name: link.areaName });
    }

    let relevantIds = new Set();
    if (categoryId) {
      const areaIds = await resolveServiceAreaIds(categoryId);
      if (areaIds.length) {
        const [relevant] = await pool.query(
          `SELECT psa.psychologist_id AS id
           FROM psychologist_service_areas psa
           WHERE psa.service_area_id IN (?)`,
          [areaIds]
        );
        relevantIds = new Set(relevant.map((r) => r.id));
      }
    }

    const psychologists = rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      name: r.name,
      bio: r.bio,
      licenseNo: r.license_no,
      areas: areaByPsych[r.id] || [],
      isRelevant: relevantIds.has(r.id),
    }));

    res.json({ psychologists, hasCategory: Boolean(categoryId) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const getCategories = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, description FROM assessment_categories ORDER BY sort_order'
    );
    res.json({ categories: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const getMyReservations = async (req, res) => {
  try {
    const [psy] = await pool.query(
      'SELECT id FROM psychologists WHERE user_id = ?',
      [req.user.id]
    );
    if (!psy.length) {
      return res.status(404).json({ message: 'Profil psikolog tidak ditemukan.' });
    }

    const [rows] = await pool.query(
      `SELECT r.id, r.status, r.created_at,
              client.id AS client_id,
              client.name AS client_name,
              r.date, s.start_time, s.end_time,
              (SELECT su.summary_text
               FROM assessment_summaries su
               JOIN assessment_attempts sa ON sa.id = su.attempt_id
               WHERE su.user_id = client.id
               ORDER BY sa.completed_at DESC
               LIMIT 1) AS summary_text
       FROM reservations r
       JOIN users client ON client.id = r.user_id
       JOIN schedules s ON s.id = r.schedule_id
       WHERE r.psychologist_id = ?
       ORDER BY r.date DESC, s.start_time DESC`,
      [psy[0].id]
    );
    res.json({ reservations: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const getPsychologistDetail = async (req, res) => {
  const { id } = req.params;
  try {
    const [psy] = await pool.query(
      `SELECT p.id, p.user_id AS userId, u.name, u.email, u.phone, p.bio, p.license_no
       FROM psychologists p
       JOIN users u ON u.id = p.user_id
       WHERE p.id = ?`,
      [id]
    );
    if (!psy.length) return res.status(404).json({ message: 'Psikolog tidak ditemukan.' });

    const [areaLinks] = await pool.query(
      `SELECT sa.id, sa.name
       FROM psychologist_service_areas psa
       JOIN service_areas sa ON sa.id = psa.service_area_id
       WHERE psa.psychologist_id = ?
       ORDER BY sa.name`,
      [id]
    );

    const [schedules] = await pool.query(
      `SELECT id, DATE_ADD(CURDATE(), INTERVAL day_offset DAY) AS date,
              start_time, end_time, status
       FROM schedules
       WHERE psychologist_id = ? AND status = 'available' AND day_offset >= 0
       ORDER BY day_offset, start_time`,
      [id]
    );

    res.json({
      psychologist: {
        id: psy[0].id,
        userId: psy[0].userId,
        name: psy[0].name,
        email: psy[0].email,
        phone: psy[0].phone,
        bio: psy[0].bio,
        licenseNo: psy[0].license_no,
        areas: areaLinks,
      },
      schedules,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export { getPsychologists, getCategories, getMyReservations, getPsychologistDetail };
