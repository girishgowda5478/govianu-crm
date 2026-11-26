// ---------- Dates (always local time, never UTC, so IST dates are correct) ----------

export const toISODate = (date) => {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const todayISO = () => toISODate(new Date());

export const addDays = (days, from = new Date()) => {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return d;
};

// Parse YYYY-MM-DD as a local date (new Date('2026-01-05') would be UTC).
export const parseISODate = (iso) => {
  if (!iso) return null;
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const formatDate = (iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) => {
  const d = parseISODate(iso);
  if (!d || Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', opts);
};

export const daysUntil = (iso) => {
  const d = parseISODate(iso);
  if (!d) return null;
  const today = parseISODate(todayISO());
  return Math.round((d - today) / 86400000);
};

export const relativeDay = (iso) => {
  const n = daysUntil(iso);
  if (n === null) return '';
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n === -1) return 'Yesterday';
  if (n < 0) return `${Math.abs(n)} days overdue`;
  return `In ${n} days`;
};

// ---------- Misc ----------

export const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export const formatINR = (value) => {
  if (!value && value !== 0) return '—';
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)} L`;
  return `₹${Number(value).toLocaleString('en-IN')}`;
};

export const digitsOnly = (phone = '') => phone.replace(/\D/g, '');

export const whatsappLink = (phone) => {
  let d = digitsOnly(phone);
  if (d.length === 10) d = `91${d}`;
  return `https://wa.me/${d}`;
};

// ---------- Validation ----------

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

// Accepts 10-digit Indian mobiles, optionally prefixed with +91 / 91 / 0.
export const isValidPhone = (phone) => {
  const d = digitsOnly(phone);
  const local = d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d;
  return /^[6-9]\d{9}$/.test(local);
};

// ---------- CSV export ----------

export const downloadCSV = (filename, rows) => {
  const escape = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = rows.map((r) => r.map(escape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
