/** Test yardımcıları: uydurma isimlerle parti kurar. Gerçek kişi verisi yazma. */
import { kisi, yeniParti } from '../src/parti.js';
import { S } from '../src/veri.js';

export function parti(davetliler = [], ek = {}) {
  S.settings.name = 'Ben';
  const p = yeniParti('ev');
  davetliler.forEach(([name, o], i) => p.guests.push(kisi(name, { at: i + 2, ...o })));
  return Object.assign(p, ek);
}
export const satir = (h, ad) => h.rows.find((r) => r.g.name === ad);
