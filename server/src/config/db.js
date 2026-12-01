const mysql = require('mysql2/promise');

// Asia/Makassar (WITA) tetap di UTC+08:00 sepanjang tahun.
// mysql2 hanya menerima format 'Z', 'local', atau '±HH:MM', dan MySQL pada Windows
// umumnya belum memuat tabel zona waktu IANA sehingga offset '+08:00' paling kompatibel.
function resolveMysqlOffset(raw) {
  const val = String(raw || '').trim();
  if (/^[+-]\d{2}:\d{2}$/.test(val)) return val;
  if (val.toLowerCase() === 'asia/makassar' || val.toLowerCase() === 'wita') return '+08:00';
  if (val.toLowerCase() === 'asia/jakarta' || val.toLowerCase() === 'wib') return '+07:00';
  if (val.toLowerCase() === 'asia/jayapura' || val.toLowerCase() === 'wit') return '+09:00';
  return '+08:00';
}

const DB_TIMEZONE_OFFSET = resolveMysqlOffset(process.env.DB_TIMEZONE || '+08:00');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'quiz_app',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: DB_TIMEZONE_OFFSET
});

// Pastikan session MySQL selaras dengan zona waktu WITA (+08:00 / Asia/Makassar)
// agar NOW(), CURDATE(), dan pembacaan kolom DATETIME tidak meleset +8 jam.
pool.on('connection', (connection) => {
  connection.query(`SET time_zone = '${DB_TIMEZONE_OFFSET}'`);
});

module.exports = pool;
