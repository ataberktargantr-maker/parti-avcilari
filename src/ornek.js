/* ---------- örnek ---------- */
import { kisi, miktar, yeniParti } from './parti.js';
import { uid } from './yardimci.js';

function ornekParti() {
  const p = yeniParti('yilbasi');
  Object.assign(p, { ornek: true, place: 'Bizim ev, Moda', addr: '', cap: 20, dress: 'Kırmızı bir parça' });
  let z = Date.now() - 9e6;
  [
    ['Elif Kaya', 'yes', 1],
    ['Mert Demir', 'yes', 0, { ride: 'arac', seats: 3, drink: false }],
    ['Zeynep Arslan', 'yes', 0, { diet: 'fıstık alerjisi' }],
    ['Can Yıldız', 'yes', 1],
    ['Selin Koç', 'yes', 0, { ride: 'taksi' }],
    ['Burak Şahin', 'yes', 0],
    ['Deniz Aydın', 'yes', 0, { drink: false }],
    ['Ece Öztürk', 'yes', 1, { diet: 'vejetaryen' }],
    ['Kerem Polat', 'maybe', 0],
    ['İrem Çelik', 'maybe', 1],
    ['Onur Aksoy', 'none', 0],
    ['Gizem Uçar', 'none', 0],
    ['Tolga Er', 'none', 0],
    ['Pelin Güneş', 'no', 0],
  ].forEach(([n, st, plus, o]) => p.guests.push(kisi(n, { st, plus, at: st === 'yes' ? (z += 6e4) : 0, ...o })));
  p.sent.davet = Date.now();
  const id = (n) => p.guests.find((g) => g.name.startsWith(n)).id;
  miktar(p, 13, 10, 6).forEach((m) => p.items.push({ id: uid(), by: '', price: 0, done: false, ...m }));
  const it = (k, o) =>
    Object.assign(
      p.items.find((i) => i.k === k),
      o,
    );
  it('buz', { by: id('Mert') });
  it('cips', { by: id('Selin') });
  it('sarap', { by: id('Can'), price: 1800, done: true });
  it('bardak', { price: 240, done: true });
  p.exp.push({ id: uid(), n: 'Süsleme', a: 650, by: p.guests[0].id, kim: 'herkes' });
  p.songs = [
    { id: uid(), n: 'Tarkan Şımarık', done: false },
    { id: uid(), n: 'Sezen Aksu Hadi Bakalım', done: false },
  ];
  return p;
}

export { ornekParti };
