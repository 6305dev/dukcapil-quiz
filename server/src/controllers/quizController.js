const db = require('../config/db');

async function getActiveQuizzes(req, res) {
  try {
    const [quizzes] = await db.query(
      `SELECT q.id, q.judul, q.deskripsi, q.durasi_detik, q.jumlah_soal, q.is_active, q.created_at,
              COUNT(qs.id) AS total_bank_soal
       FROM quizzes q
       LEFT JOIN questions qs ON qs.quiz_id = q.id
       WHERE q.is_active = TRUE
       GROUP BY q.id
       ORDER BY q.created_at DESC`
    );

    // Ambil attempt terakhir user untuk setiap quiz
    const [attempts] = await db.query(
      `SELECT id, quiz_id, started_at, finished_at, score, status
       FROM quiz_attempts
       WHERE user_id = ?
       ORDER BY started_at DESC`,
      [req.user.id]
    );

    const attemptsByQuiz = {};
    for (const att of attempts) {
      if (!attemptsByQuiz[att.quiz_id]) {
        attemptsByQuiz[att.quiz_id] = att;
      }
    }

    const data = quizzes.map((q) => ({
      ...q,
      latest_attempt: attemptsByQuiz[q.id] || null
    }));

    return res.json({ quizzes: data });
  } catch (err) {
    console.error('getActiveQuizzes error:', err);
    return res.status(500).json({ message: 'Gagal memuat daftar quiz aktif.' });
  }
}

async function getMyAttempts(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT a.id, a.quiz_id, q.judul AS quiz_judul, q.durasi_detik, q.jumlah_soal,
              a.started_at, a.finished_at, a.score, a.status,
              CASE
                WHEN a.finished_at IS NOT NULL THEN TIMESTAMPDIFF(SECOND, a.started_at, a.finished_at)
                ELSE NULL
              END AS durasi_pengerjaan
       FROM quiz_attempts a
       JOIN quizzes q ON q.id = a.quiz_id
       WHERE a.user_id = ?
       ORDER BY a.started_at DESC`,
      [req.user.id]
    );

    return res.json({ attempts: rows });
  } catch (err) {
    console.error('getMyAttempts error:', err);
    return res.status(500).json({ message: 'Gagal memuat riwayat pengerjaan.' });
  }
}

async function getRanking(req, res) {
  try {
    const quizId = req.query.quiz_id ? Number(req.query.quiz_id) : null;

    const quizFilterSub = quizId ? 'AND quiz_id = ?' : '';
    const quizFilterMain = quizId ? 'AND a.quiz_id = ?' : '';
    const params = quizId ? [quizId, quizId] : [];

    const [rows] = await db.query(
      `SELECT u.id AS user_id, u.nik, u.nama,
              best.skor_tertinggi,
              COALESCE(
                MIN(
                  CASE
                    WHEN COALESCE(a.score, 0) = COALESCE(best.skor_tertinggi, 0)
                    THEN TIMESTAMPDIFF(SECOND, a.started_at, COALESCE(a.finished_at, NOW()))
                  END
                ),
                MIN(TIMESTAMPDIFF(SECOND, a.started_at, COALESCE(a.finished_at, NOW())))
              ) AS waktu_tercepat,
              MAX(a.finished_at) AS attempt_terbaru,
              best.total_attempt
       FROM users u
       JOIN (
         SELECT user_id,
                MAX(score) AS skor_tertinggi,
                COUNT(id) AS total_attempt
         FROM quiz_attempts
         WHERE status IN ('finished', 'expired') ${quizFilterSub}
         GROUP BY user_id
       ) best ON best.user_id = u.id
       JOIN quiz_attempts a ON a.user_id = u.id
         AND a.status IN ('finished', 'expired') ${quizFilterMain}
       WHERE u.role = 'peserta'
       GROUP BY u.id, u.nik, u.nama, best.skor_tertinggi, best.total_attempt
       ORDER BY
         CASE WHEN best.total_attempt = 1 THEN 0 ELSE 1 END ASC,
         best.skor_tertinggi DESC,
         waktu_tercepat ASC,
         best.total_attempt ASC,
         attempt_terbaru ASC`,
      params
    );

    const ranking = rows.map((row, idx) => ({
      rank: idx + 1,
      ...row
    }));

    return res.json({ ranking });
  } catch (err) {
    console.error('getRanking error:', err);
    return res.status(500).json({ message: 'Gagal memuat data ranking.' });
  }
}

module.exports = {
  getActiveQuizzes,
  getMyAttempts,
  getRanking
};
