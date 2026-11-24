import pool from '../config/database.js';

const GENERAL_LABEL = 'Kebutuhan konsultasi umum / belum teridentifikasi';

const NON_IDENTIFIED_STATUSES = new Set(['skipped', 'unsure', 'prefer_not_to_say']);

const NON_IDENTIFIED_OPTIONS = new Set([
  'Tidak menjawab',
  'Belum tahu / tidak yakin',
  'Memilih untuk tidak menjawab',
]);

// Opsi "Masalah lainnya" dianggap kategori umum (tidak dipetakan ke kategori pasti)
const GENERAL_LAX_OPTIONS = new Set(['Masalah lainnya']);

const getQuestions = async (req, res) => {
  try {
    const [categories] = await pool.query(
      'SELECT id, name, description, sort_order FROM assessment_categories ORDER BY sort_order'
    );
    const [questions] = await pool.query(
      'SELECT id, category_id, question_text, is_required, question_type, has_free_text, sort_order FROM questions ORDER BY sort_order'
    );
    const [options] = await pool.query(
      'SELECT id, question_id, option_text, sort_order FROM answer_options ORDER BY sort_order'
    );

    const optionsByQuestion = {};
    for (const o of options) {
      if (!optionsByQuestion[o.question_id]) optionsByQuestion[o.question_id] = [];
      optionsByQuestion[o.question_id].push({ id: o.id, text: o.option_text });
    }

    const questionList = questions.map((q) => ({
      id: q.id,
      categoryId: q.category_id,
      text: q.question_text,
      isRequired: q.is_required,
      type: q.question_type,
      hasFreeText: Boolean(q.has_free_text),
      sortOrder: q.sort_order,
      options: optionsByQuestion[q.id] || [],
    }));

    res.json({ categories, questions: questionList });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const computeSummary = async (questionIdToAnswer, questionRows) => {
  // Pertanyaan pemicu utama = Q13 ("Apa permasalahan utama..."), sort_order = 13
  const trigger = questionRows.find((q) => q.sort_order === 13);
  if (!trigger) return { label: GENERAL_LABEL, categoryId: null };

  const answer = questionIdToAnswer[trigger.id];
  if (!answer || NON_IDENTIFIED_STATUSES.has(answer.status)) {
    return { label: GENERAL_LABEL, categoryId: null };
  }

  if (answer.optionText && NON_IDENTIFIED_OPTIONS.has(answer.optionText)) {
    return { label: GENERAL_LABEL, categoryId: null };
  }

  if (answer.optionText && GENERAL_LAX_OPTIONS.has(answer.optionText)) {
    return { label: GENERAL_LABEL, categoryId: null };
  }

  if (answer.optionText) {
    // Hapus awalan "Masalah " agar cocok dengan nama kategori (mis. "Masalah keluarga" -> "keluarga")
    const searchTerm = answer.optionText.replace(/^Masalah\s+/i, '').trim();
    const [cats] = await pool.query(
      'SELECT id, name FROM assessment_categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
      [searchTerm]
    );
    if (cats.length) {
      return {
        label: `Informasi awal yang kamu bagikan menunjukkan bahwa hal yang paling ingin kamu bahas berkaitan dengan ${cats[0].name.toLowerCase()}.`,
        categoryId: cats[0].id,
      };
    }
  }

  return { label: GENERAL_LABEL, categoryId: null };
};

const submitAttempt = async (req, res) => {
  const { answers } = req.body;
  if (!Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ message: 'Jawaban wajib diisi.' });
  }

  try {
    const [questionRows] = await pool.query(
      'SELECT id, sort_order FROM questions'
    );
    const validQuestionIds = new Set(questionRows.map((q) => q.id));

    for (const a of answers) {
      if (!validQuestionIds.has(a.questionId)) {
        return res.status(400).json({ message: 'Pertanyaan tidak valid.' });
      }
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [attemptResult] = await connection.query(
        'INSERT INTO assessment_attempts (user_id, status, completed_at) VALUES (?, ?, NOW())',
        [req.user.id, 'completed']
      );
      const attemptId = attemptResult.insertId;

      const questionIdToAnswer = {};

      for (const a of answers) {
        const status = a.status || 'answered';
        const optionText = a.optionText || null;
        const optionId = a.optionId || null;
        const answerText = a.text || null;

        await connection.query(
          `INSERT INTO assessment_answers (attempt_id, question_id, answer_option_id, answer_text, status)
           VALUES (?, ?, ?, ?, ?)`,
          [attemptId, a.questionId, optionId, answerText, status]
        );

        questionIdToAnswer[a.questionId] = {
          status,
          optionText,
          optionId,
          text: answerText,
        };
      }

      let summary = await computeSummary(questionIdToAnswer, questionRows);

      if (summary.categoryId === null) {
        summary = { label: GENERAL_LABEL, categoryId: null };
      }

      await connection.query(
        `INSERT INTO assessment_summaries (attempt_id, user_id, summary_text, identified_category_id)
         VALUES (?, ?, ?, ?)`,
        [attemptId, req.user.id, summary.label, summary.categoryId]
      );

      await connection.commit();

      res.status(201).json({
        attemptId,
        summary: summary.label,
        isGeneral: summary.label === GENERAL_LABEL,
      });
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

const getMyAttempts = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.id, a.status, a.completed_at, s.summary_text, s.identified_category_id
       FROM assessment_attempts a
       LEFT JOIN assessment_summaries s ON s.attempt_id = a.id
       WHERE a.user_id = ?
       ORDER BY a.completed_at DESC`,
      [req.user.id]
    );
    res.json({ attempts: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

export { getQuestions, submitAttempt, getMyAttempts };
