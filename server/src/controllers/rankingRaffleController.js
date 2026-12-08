const db = require('../config/db');
const { sanitizeString } = require('../utils/validator');

const DEFAULT_RAFFLE_PRIZES = [
  ['TV', 1, 1, '#FFD84D', 'tv'],
  ['Kulkas', 1, 2, '#93C5FD', 'refrigerator'],
  ['Kipas Angin', 1, 3, '#67E8F9', 'fan'],
  ['Blender', 1, 4, '#A3F7BF', 'cup-soda'],
  ['Mixer', 1, 5, '#C4B5FD', 'utensils'],
  ['Rice Cooker', 1, 6, '#FF9F68', 'cooking-pot'],
  ['Setrika', 5, 7, '#F9A8D4', 'sparkles']
];

const ALLOWED_ICONS = new Set([
  'tv',
  'refrigerator',
  'fan',
  'cup-soda',
  'utensils',
  'cooking-pot',
  'sparkles',
  'gift',
  'trophy',
  'award'
]);

let raffleTablesReadyPromise = null;

function ensureRankingRaffleTables() {
  if (!raffleTablesReadyPromise) {
    raffleTablesReadyPromise = (async () => {
      await db.query(`
        CREATE TABLE IF NOT EXISTS ranking_raffle_prizes (
          id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          nama VARCHAR(150) NOT NULL,
          kuota INT NOT NULL DEFAULT 1,
          urutan INT NOT NULL DEFAULT 1,
          warna VARCHAR(20) NOT NULL DEFAULT '#FFD84D',
          ikon VARCHAR(40) NOT NULL DEFAULT 'gift',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_raffle_prizes_urutan (urutan, id)
        ) ENGINE=InnoDB
      `);

      const [existingPrizes] = await db.query('SELECT id FROM ranking_raffle_prizes LIMIT 1');
      if (existingPrizes.length === 0) {
        await db.query(
          'INSERT INTO ranking_raffle_prizes (nama, kuota, urutan, warna, ikon) VALUES ?',
          [DEFAULT_RAFFLE_PRIZES]
        );
      }

      await db.query(`
        CREATE TABLE IF NOT EXISTS ranking_raffle_winners (
          id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          prize_id BIGINT UNSIGNED NOT NULL,
          quiz_id BIGINT UNSIGNED NULL DEFAULT NULL,
          user_id BIGINT UNSIGNED NOT NULL,
          rank_number INT NOT NULL,
          nik VARCHAR(16) NOT NULL,
          nama VARCHAR(100) NOT NULL,
          no_whatsapp VARCHAR(20) NOT NULL,
          skor_tertinggi INT NOT NULL DEFAULT 0,
          waktu_tercepat INT NULL DEFAULT NULL,
          status ENUM('won', 'forfeited') NOT NULL DEFAULT 'won',
          won_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT fk_raffle_winners_prize
            FOREIGN KEY (prize_id) REFERENCES ranking_raffle_prizes(id)
            ON DELETE CASCADE,
          CONSTRAINT fk_raffle_winners_user
            FOREIGN KEY (user_id) REFERENCES users(id)
            ON DELETE CASCADE,
          UNIQUE KEY uq_raffle_winner_user (user_id),
          INDEX idx_raffle_winners_prize_status (prize_id, status)
        ) ENGINE=InnoDB
      `);
    })().catch((err) => {
      raffleTablesReadyPromise = null;
      throw err;
    });
  }
  return raffleTablesReadyPromise;
}

function normalizeHexColor(input) {
  const clean = sanitizeString(input || '');
  return /^#[0-9A-Fa-f]{6}$/.test(clean) ? clean.toUpperCase() : '#FFD84D';
}

function normalizeIcon(input) {
  const clean = sanitizeString(input || '').toLowerCase();
  return ALLOWED_ICONS.has(clean) ? clean : 'gift';
}

function normalizeKuota(input) {
  const num = Number(input);
  if (!Number.isFinite(num) || num < 1) return 1;
  return Math.min(100, Math.floor(num));
}

function parseCandidateLimit(rawLimit) {
  const str = String(rawLimit ?? '100').trim().toLowerCase();
  if (str === 'all' || str === 'semua' || str === '0') {
    return null; // null = tanpa batas (semua peserta berperingkat)
  }
  const num = Number(str);
  if (!Number.isFinite(num) || num < 1) {
    return 100;
  }
  return Math.floor(num);
}

async function queryRankedCandidates(quizId = null, limit = 100) {
  const quizFilterSub = quizId ? 'AND quiz_id = ?' : '';
  const quizFilterMain = quizId ? 'AND a.quiz_id = ?' : '';
  const params = quizId ? [quizId, quizId] : [];

  const [rows] = await db.query(
    `SELECT u.id AS user_id, u.nik, u.nama, u.no_whatsapp,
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
     GROUP BY u.id, u.nik, u.nama, u.no_whatsapp, best.skor_tertinggi, best.total_attempt`,
    params
  );

  // Gunakan urutan tie-breaker yang 100% identik dengan RankingView.vue
  rows.sort((a, b) => {
    const aGroup = Number(a.total_attempt || 0) === 1 ? 0 : 1;
    const bGroup = Number(b.total_attempt || 0) === 1 ? 0 : 1;
    if (aGroup !== bGroup) return aGroup - bGroup;

    const scoreDiff = Number(b.skor_tertinggi || 0) - Number(a.skor_tertinggi || 0);
    if (scoreDiff !== 0) return scoreDiff;

    const timeDiff = Number(a.waktu_tercepat ?? Infinity) - Number(b.waktu_tercepat ?? Infinity);
    if (timeDiff !== 0) return timeDiff;

    const attemptDiff = Number(a.total_attempt || 0) - Number(b.total_attempt || 0);
    if (attemptDiff !== 0) return attemptDiff;

    const aFinished = a.attempt_terbaru ? new Date(a.attempt_terbaru).getTime() : Infinity;
    const bFinished = b.attempt_terbaru ? new Date(b.attempt_terbaru).getTime() : Infinity;
    return aFinished - bFinished;
  });

  const totalRanked = rows.length;
  const sliced = limit === null ? rows : rows.slice(0, limit);
  const candidates = sliced.map((row, idx) => ({
    ...row,
    user_id: Number(row.user_id),
    skor_tertinggi: Number(row.skor_tertinggi || 0),
    waktu_tercepat: row.waktu_tercepat !== null && row.waktu_tercepat !== undefined ? Number(row.waktu_tercepat) : null,
    total_attempt: Number(row.total_attempt || 0),
    rank: idx + 1
  }));

  return { candidates, totalRanked };
}

async function queryPrizesWithCounts(executor = db) {
  const [rows] = await executor.query(
    `SELECT p.id,
            p.nama,
            p.kuota,
            p.urutan,
            p.warna,
            p.ikon,
            COALESCE(SUM(CASE WHEN w.status = 'won' THEN 1 ELSE 0 END), 0) AS won_count
     FROM ranking_raffle_prizes p
     LEFT JOIN ranking_raffle_winners w ON w.prize_id = p.id
     GROUP BY p.id, p.nama, p.kuota, p.urutan, p.warna, p.ikon
     ORDER BY p.urutan ASC, p.id ASC`
  );

  return rows.map((row) => {
    const kuota = Number(row.kuota || 1);
    const wonCount = Number(row.won_count || 0);
    return {
      id: Number(row.id),
      nama: row.nama,
      kuota,
      urutan: Number(row.urutan || 1),
      warna: row.warna || '#FFD84D',
      ikon: row.ikon || 'gift',
      won_count: wonCount,
      remaining_quota: Math.max(0, kuota - wonCount)
    };
  });
}

async function queryWinnersList(executor = db) {
  const [rows] = await executor.query(
    `SELECT w.id,
            w.prize_id,
            w.quiz_id,
            w.user_id,
            w.rank_number,
            w.nik,
            w.nama,
            w.no_whatsapp,
            w.skor_tertinggi,
            w.waktu_tercepat,
            w.status,
            w.won_at,
            DATE_FORMAT(w.won_at, '%H.%i.%s') AS time_label,
            UNIX_TIMESTAMP(w.won_at) * 1000 AS timestamp,
            p.nama AS prize_nama,
            p.warna AS prize_warna,
            p.ikon AS prize_ikon,
            p.urutan AS prize_urutan
     FROM ranking_raffle_winners w
     JOIN ranking_raffle_prizes p ON p.id = w.prize_id
     ORDER BY w.id DESC`
  );

  return rows.map((row) => ({
    ...row,
    id: Number(row.id),
    prize_id: Number(row.prize_id),
    quiz_id: row.quiz_id ? Number(row.quiz_id) : null,
    user_id: Number(row.user_id),
    rank_number: Number(row.rank_number),
    skor_tertinggi: Number(row.skor_tertinggi || 0),
    waktu_tercepat: row.waktu_tercepat !== null && row.waktu_tercepat !== undefined ? Number(row.waktu_tercepat) : null,
    timestamp: Number(row.timestamp || Date.now())
  }));
}

// GET /api/admin/ranking-raffle
async function getRaffleState(req, res) {
  try {
    await ensureRankingRaffleTables();
    const quizId = req.query.quiz_id ? Number(req.query.quiz_id) : null;
    const parsedLimit = parseCandidateLimit(req.query.limit);

    const [{ candidates, totalRanked }, prizes, winners, [quizzes]] = await Promise.all([
      queryRankedCandidates(quizId, parsedLimit),
      queryPrizesWithCounts(),
      queryWinnersList(),
      db.query('SELECT id, judul, is_active FROM quizzes ORDER BY created_at DESC')
    ]);

    return res.json({
      candidates,
      total_ranked: totalRanked,
      applied_limit: parsedLimit === null ? 'all' : parsedLimit,
      prizes,
      winners,
      quizzes
    });
  } catch (err) {
    console.error('getRaffleState error:', err);
    return res.status(500).json({ message: 'Gagal memuat data undian peserta.' });
  }
}

// POST /api/admin/ranking-raffle/winners
async function recordWinner(req, res) {
  let conn = null;
  try {
    await ensureRankingRaffleTables();
    const {
      prize_id,
      quiz_id,
      user_id,
      rank_number,
      skor_tertinggi,
      waktu_tercepat
    } = req.body || {};

    const prizeId = Number(prize_id);
    const userId = Number(user_id);
    const rankNum = Number(rank_number);
    const quizId = quiz_id ? Number(quiz_id) : null;

    if (!Number.isFinite(prizeId) || prizeId <= 0) {
      return res.status(400).json({ message: 'Hadiah wajib dipilih.' });
    }
    if (!Number.isFinite(userId) || userId <= 0) {
      return res.status(400).json({ message: 'Kandidat pemenang tidak valid.' });
    }
    if (!Number.isFinite(rankNum) || rankNum < 1) {
      return res.status(400).json({ message: 'Peringkat pemenang tidak valid.' });
    }

    conn = await db.getConnection();
    await conn.beginTransaction();

    const [prizeRows] = await conn.query(
      'SELECT id, nama, kuota, warna, ikon, urutan FROM ranking_raffle_prizes WHERE id = ? FOR UPDATE',
      [prizeId]
    );
    if (prizeRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Hadiah tidak ditemukan.' });
    }
    const prize = prizeRows[0];

    const [[quotaRow]] = await conn.query(
      "SELECT COUNT(*) AS cnt FROM ranking_raffle_winners WHERE prize_id = ? AND status = 'won'",
      [prizeId]
    );
    if (Number(quotaRow.cnt || 0) >= Number(prize.kuota || 1)) {
      await conn.rollback();
      return res.status(400).json({ message: `Kuota hadiah "${prize.nama}" sudah terpenuhi.` });
    }

    const [existingWinner] = await conn.query(
      'SELECT id, status FROM ranking_raffle_winners WHERE user_id = ? FOR UPDATE',
      [userId]
    );
    if (existingWinner.length > 0) {
      await conn.rollback();
      return res.status(409).json({ message: 'Peserta ini sudah pernah terpilih dalam sesi undian.' });
    }

    const [userRows] = await conn.query(
      "SELECT id, nik, nama, no_whatsapp FROM users WHERE id = ? AND role = 'peserta'",
      [userId]
    );
    if (userRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Data peserta tidak ditemukan.' });
    }
    const user = userRows[0];

    const cleanScore = Number.isFinite(Number(skor_tertinggi)) ? Number(skor_tertinggi) : 0;
    const cleanTime =
      waktu_tercepat !== null && waktu_tercepat !== undefined && Number.isFinite(Number(waktu_tercepat))
        ? Number(waktu_tercepat)
        : null;

    const [insertRes] = await conn.query(
      `INSERT INTO ranking_raffle_winners
        (prize_id, quiz_id, user_id, rank_number, nik, nama, no_whatsapp, skor_tertinggi, waktu_tercepat, status, won_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'won', NOW())`,
      [prizeId, quizId, user.id, rankNum, user.nik, user.nama, user.no_whatsapp, cleanScore, cleanTime]
    );

    await conn.commit();

    const [prizes, winners] = await Promise.all([queryPrizesWithCounts(), queryWinnersList()]);
    const savedWinner = winners.find((w) => w.id === Number(insertRes.insertId)) || null;

    return res.status(201).json({
      message: 'Pemenang undian berhasil disimpan.',
      winner: savedWinner,
      prizes,
      winners
    });
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch (_) {}
    }
    console.error('recordWinner error:', err);
    return res.status(500).json({ message: 'Gagal menyimpan data pemenang undian.' });
  } finally {
    if (conn) conn.release();
  }
}

// PATCH /api/admin/ranking-raffle/winners/:id/forfeit
async function forfeitWinner(req, res) {
  try {
    await ensureRankingRaffleTables();
    const winnerId = Number(req.params.id);
    const [result] = await db.query(
      "UPDATE ranking_raffle_winners SET status = 'forfeited' WHERE id = ?",
      [winnerId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Data pemenang tidak ditemukan.' });
    }

    const [prizes, winners] = await Promise.all([queryPrizesWithCounts(), queryWinnersList()]);
    return res.json({
      message: 'Peserta ditandai gugur dan kuota hadiah dikembalikan untuk diundi ulang.',
      prizes,
      winners
    });
  } catch (err) {
    console.error('forfeitWinner error:', err);
    return res.status(500).json({ message: 'Gagal memproses status gugur.' });
  }
}

// DELETE /api/admin/ranking-raffle/winners/:id
async function deleteWinner(req, res) {
  try {
    await ensureRankingRaffleTables();
    const winnerId = Number(req.params.id);
    const [result] = await db.query('DELETE FROM ranking_raffle_winners WHERE id = ?', [winnerId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Data pemenang tidak ditemukan.' });
    }

    const [prizes, winners] = await Promise.all([queryPrizesWithCounts(), queryWinnersList()]);
    return res.json({
      message: 'Catatan pemenang dihapus dan kuota hadiah dikembalikan.',
      prizes,
      winners
    });
  } catch (err) {
    console.error('deleteWinner error:', err);
    return res.status(500).json({ message: 'Gagal menghapus data pemenang.' });
  }
}

// DELETE /api/admin/ranking-raffle/reset
async function resetRaffle(req, res) {
  try {
    await ensureRankingRaffleTables();
    const resetPrizes = req.query.reset_prizes === '1' || Boolean(req.body?.reset_prizes);

    await db.query('DELETE FROM ranking_raffle_winners');

    if (resetPrizes) {
      await db.query('DELETE FROM ranking_raffle_prizes');
      await db.query(
        'INSERT INTO ranking_raffle_prizes (nama, kuota, urutan, warna, ikon) VALUES ?',
        [DEFAULT_RAFFLE_PRIZES]
      );
    }

    const [prizes, winners] = await Promise.all([queryPrizesWithCounts(), queryWinnersList()]);
    return res.json({
      message: resetPrizes
        ? 'Seluruh riwayat pemenang dan daftar hadiah dikembalikan ke setelan awal.'
        : 'Seluruh riwayat pemenang berhasil direset.',
      prizes,
      winners
    });
  } catch (err) {
    console.error('resetRaffle error:', err);
    return res.status(500).json({ message: 'Gagal mereset sesi undian.' });
  }
}

// POST /api/admin/ranking-raffle/prizes
async function createPrize(req, res) {
  try {
    await ensureRankingRaffleTables();
    const { nama, kuota, urutan, warna, ikon } = req.body || {};
    const cleanNama = sanitizeString(nama);
    if (!cleanNama) {
      return res.status(400).json({ message: 'Nama hadiah wajib diisi.' });
    }

    const cleanKuota = normalizeKuota(kuota);
    const cleanUrutan = Number.isFinite(Number(urutan)) ? Number(urutan) : 1;
    const cleanWarna = normalizeHexColor(warna);
    const cleanIkon = normalizeIcon(ikon);

    await db.query(
      'INSERT INTO ranking_raffle_prizes (nama, kuota, urutan, warna, ikon) VALUES (?, ?, ?, ?, ?)',
      [cleanNama, cleanKuota, cleanUrutan, cleanWarna, cleanIkon]
    );

    const prizes = await queryPrizesWithCounts();
    return res.status(201).json({
      message: 'Hadiah undian berhasil ditambahkan.',
      prizes
    });
  } catch (err) {
    console.error('createPrize error:', err);
    return res.status(500).json({ message: 'Gagal menambahkan hadiah undian.' });
  }
}

// PUT /api/admin/ranking-raffle/prizes/:id
async function updatePrize(req, res) {
  try {
    await ensureRankingRaffleTables();
    const prizeId = Number(req.params.id);
    const { nama, kuota, urutan, warna, ikon } = req.body || {};
    const cleanNama = sanitizeString(nama);
    if (!cleanNama) {
      return res.status(400).json({ message: 'Nama hadiah wajib diisi.' });
    }

    const [[wonRow]] = await db.query(
      "SELECT COUNT(*) AS cnt FROM ranking_raffle_winners WHERE prize_id = ? AND status = 'won'",
      [prizeId]
    );
    const currentWon = Number(wonRow.cnt || 0);
    const cleanKuota = normalizeKuota(kuota);

    if (cleanKuota < currentWon) {
      return res.status(400).json({
        message: `Kuota tidak boleh lebih kecil dari jumlah pemenang yang sudah terpilih (${currentWon}).`
      });
    }

    const cleanUrutan = Number.isFinite(Number(urutan)) ? Number(urutan) : 1;
    const cleanWarna = normalizeHexColor(warna);
    const cleanIkon = normalizeIcon(ikon);

    const [result] = await db.query(
      `UPDATE ranking_raffle_prizes
       SET nama = ?, kuota = ?, urutan = ?, warna = ?, ikon = ?
       WHERE id = ?`,
      [cleanNama, cleanKuota, cleanUrutan, cleanWarna, cleanIkon, prizeId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Hadiah tidak ditemukan.' });
    }

    const [prizes, winners] = await Promise.all([queryPrizesWithCounts(), queryWinnersList()]);
    return res.json({
      message: 'Hadiah undian berhasil diperbarui.',
      prizes,
      winners
    });
  } catch (err) {
    console.error('updatePrize error:', err);
    return res.status(500).json({ message: 'Gagal memperbarui hadiah undian.' });
  }
}

// DELETE /api/admin/ranking-raffle/prizes/:id
async function deletePrize(req, res) {
  try {
    await ensureRankingRaffleTables();
    const prizeId = Number(req.params.id);
    const [result] = await db.query('DELETE FROM ranking_raffle_prizes WHERE id = ?', [prizeId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Hadiah tidak ditemukan.' });
    }

    const [prizes, winners] = await Promise.all([queryPrizesWithCounts(), queryWinnersList()]);
    return res.json({
      message: 'Hadiah undian berhasil dihapus.',
      prizes,
      winners
    });
  } catch (err) {
    console.error('deletePrize error:', err);
    return res.status(500).json({ message: 'Gagal menghapus hadiah undian.' });
  }
}

module.exports = {
  ensureRankingRaffleTables,
  getRaffleState,
  recordWinner,
  forfeitWinner,
  deleteWinner,
  resetRaffle,
  createPrize,
  updatePrize,
  deletePrize
};
