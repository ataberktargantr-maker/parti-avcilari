/* Uygulamanın tek durumu (S) ve cihazdaki kayıt (localStorage). Eşitleme bunun üstüne eklenir. */
import { iso } from './yardimci.js';

const LS = 'pa1';
/* Yeni cihazın boş ayarları; eşitlemede "bu cihazda hiç değişmedi" ölçüsü olarak da kullanılır. */
const AYAR_ILK = {
  id: 'ayar',
  upd: 0,
  name: '',
  phone: '',
  iban: '',
  ibanad: '',
  round: 5,
  rules: "Ayakkabılar girişte kalıyor.\nSigara yalnız balkonda.\nGece 12'den sonra balkonda sessiz.",
  tpl: {},
};
const S = {
  parties: [],
  settings: structuredClone(AYAR_ILK),
  cur: '',
  tab: 'parti',
  sub: 'kapi',
  fil: 'hepsi',
  dirty: [],
  takim: null,
  secilen: '',
};
const byId = (id) => (id === 'ayar' ? S.settings : S.parties.find((p) => p.id === id));
const canli = () => S.parties.filter((p) => !p.deleted).sort((a, b) => ((a.date || '9') < (b.date || '9') ? -1 : 1));
const cur = () => canli().find((p) => p.id === S.cur) || null;
const yakin = () => {
  const b = iso(new Date(Date.now() - 864e5)),
    l = canli();
  return l.find((p) => p.date >= b) || l.at(-1);
};
function yerel() {
  try {
    localStorage.setItem(LS, JSON.stringify({ parties: S.parties, settings: S.settings, cur: S.cur, dirty: S.dirty }));
    return true;
  } catch {
    return false;
  }
}
function oku() {
  try {
    const j = JSON.parse(localStorage.getItem(LS) || 'null');
    if (j) {
      S.parties = j.parties || [];
      S.settings = Object.assign(structuredClone(AYAR_ILK), j.settings || {}, { id: 'ayar' });
      S.cur = j.cur || '';
      S.dirty = j.dirty || [];
    }
  } catch {
    /* bozuk ya da kapalı depolama: boş başla */
  }
}
/* Eşitleme motoru kayıtları buradan duyar. */
let duyan = () => {};
const kayitDinle = (fn) => {
  duyan = fn;
};
/* S.dirty: buluta gitmemiş kayıtların kimlikleri. Örnek parti hiçbir zaman gönderilmez. */
function kaydet(o) {
  o.upd = Math.max(Date.now(), (o.upd || 0) + 1);
  if (!o.ornek && !S.dirty.includes(o.id)) S.dirty.push(o.id);
  yerel();
  duyan();
}

export { AYAR_ILK, S, byId, canli, cur, kaydet, kayitDinle, oku, yakin, yerel };
