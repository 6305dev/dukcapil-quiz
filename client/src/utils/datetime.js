export const WITA_TIMEZONE = 'Asia/Makassar';

/**
 * Mengubah nilai tanggal dari API (ISO string, timestamp, atau string DATETIME MySQL)
 * menjadi instance Date yang valid.
 */
export function parseApiDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  const raw = String(value).trim();
  if (!raw) return null;

  // String DATETIME MySQL tanpa informasi offset ("YYYY-MM-DD HH:mm:ss")
  // diinterpretasikan langsung sebagai waktu Asia/Makassar (+08:00).
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(raw)) {
    const d = new Date(`${raw.replace(' ', 'T')}+08:00`);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Format tanggal & waktu ke zona waktu Asia/Makassar (WITA).
 * Contoh: "1 Des 2026, 17.15 WITA"
 */
export function formatDateTimeWita(value, { withZoneLabel = true } = {}) {
  const date = parseApiDate(value);
  if (!date) return '-';

  const formatted = new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date);

  return withZoneLabel ? `${formatted} WITA` : formatted;
}

/**
 * Format jam:menit:detik ke zona waktu Asia/Makassar.
 */
export function formatTimeWita(value) {
  const date = parseApiDate(value);
  if (!date) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(date);
}

/**
 * Format tanggal lengkap (Hari, DD Bulan YYYY) dalam zona waktu Asia/Makassar.
 * Mendukung string YYYY-MM-DD maupun Date/ISO string.
 */
export function formatFullDateWita(value) {
  let date = null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    date = new Date(`${value.trim()}T12:00:00+08:00`);
  } else {
    date = parseApiDate(value) || new Date();
  }

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
}

/**
 * Menghasilkan tanggal hari ini (YYYY-MM-DD) berdasarkan zona waktu Asia/Makassar.
 */
export function getTodayIsoWita(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: WITA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}
