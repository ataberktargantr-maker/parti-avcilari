/* ---------- yardımcılar ---------- */
const $ = (s) => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const norm = (s) =>
  String(s ?? '')
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const tl = (n) =>
  (Math.round(n * 100) / 100).toLocaleString('tr-TR', {
    minimumFractionDigits: Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2,
    maximumFractionDigits: 2,
  }) + '\u00a0₺';
const para = (s) => {
  s = String(s ?? '').replace(/[^\d.,]/g, '');
  if (!s) return 0;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return +s || 0;
};
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const gun = (s, t = '00:00') => {
  const [y, m, d] = s.split('-').map(Number),
    [h, k] = (t || '00:00').split(':').map(Number);
  return new Date(y, m - 1, d, h || 0, k || 0);
};
const tarih = (s) => (s ? gun(s).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }) : '');
const dk = (t) => {
  const [h, m] = (t || '0:0').split(':').map(Number);
  return h * 60 + (m || 0);
};
const karis = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const r = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [a[i], a[r]] = [a[r], a[i]];
  }
  return a;
};

export { $, dk, esc, gun, iso, karis, norm, pad, para, sum, tarih, tl, uid };
