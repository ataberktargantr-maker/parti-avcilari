/*
 * Eşitleme motoru. Yerel öncelikli: uygulama hiçbir zaman bulutu beklemez.
 * Uzak depo dışarıdan verilir (firestore.js; testlerde bellek içi):
 *   liste()              → {kimlik: belirteç}   (veri inmez)
 *   getir(kimlikler)     → [{id, metin, bel}]
 *   yaz(id, metin, bel)  → yeni belirteç; belge bu arada değiştiyse Cakisma atar
 */
import { AYAR_ILK, S, byId, cur, kayitDinle, yakin, yerel } from './veri.js';
import { birlestir, esit, nesne } from './birlestir.js';

class Cakisma extends Error {
  constructor() {
    super('cakisma');
    this.name = 'Cakisma';
  }
}
class Yetki extends Error {
  constructor(kod) {
    super('yetki ' + kod);
    this.name = 'Yetki';
    this.kod = kod;
  }
}
class Ag extends Error {
  constructor(kod = 0) {
    super('ag ' + kod);
    this.name = 'Ag';
    this.kod = kod;
  }
}

const LSE = 'pa1-es';
/* bel: her kaydın buluttaki son belirteci, temel: son eşitlenen metni (birleştirmenin ölçüsü) */
let E = { uid: '', bel: {}, temel: {} };
let uzak = null,
  calisan = null,
  yeniden = false,
  saatci = 0,
  cizdir = () => {},
  haber = () => {};
/* k: kapali | calisiyor | tamam | bekliyor (ağ yok) | oturum (401) | kural (403) */
const durum = { k: 'kapali', son: 0 };
const yazE = () => {
  try {
    localStorage.setItem(LSE, JSON.stringify(E));
  } catch {
    /* yer yok: sonraki açılışta tam karşılaştırma yapılır */
  }
};
function durumla(k) {
  durum.k = k;
  if (k === 'tamam') durum.son = Date.now();
  haber();
}
const kirlet = (id) => {
  if (!S.dirty.includes(id)) S.dirty.push(id);
};
const temizle = (id) => {
  S.dirty = S.dirty.filter((x) => x !== id);
};
const gecerli = (o, id) => nesne(o) && o.id === id && (id === 'ayar' || o.deleted === true || Array.isArray(o.guests));

/* Bu cihaz daha önce hangi hesapla eşitlendi? */
function eskiHesap() {
  try {
    const j = JSON.parse(localStorage.getItem(LSE) || 'null');
    if (j?.uid) E = { uid: j.uid, bel: j.bel || {}, temel: j.temel || {} };
  } catch {
    /* yok say */
  }
  return E.uid;
}
function bagla(depo, uid, { ciz: c = () => {}, haber: h = () => {} } = {}) {
  if (eskiHesap() !== uid) E = { uid, bel: {}, temel: {} };
  uzak = depo;
  cizdir = c;
  haber = h;
  for (const o of [S.settings, ...S.parties]) if (!o.ornek && o.upd && !E.bel[o.id]) kirlet(o.id);
  yazE();
  yerel();
  kayitDinle(() => planla(1200));
  return esitle();
}
function coz() {
  uzak = null;
  clearTimeout(saatci);
  kayitDinle(() => {});
  durumla('kapali');
}
function hesabiUnut() {
  coz();
  E = { uid: '', bel: {}, temel: {} };
  try {
    localStorage.removeItem(LSE);
  } catch {
    /* yok say */
  }
}
function planla(ms) {
  clearTimeout(saatci);
  if (uzak) saatci = setTimeout(esitle, ms);
}

/* Buluttan gelen kaydı işler; ekranı etkileyen bir şey değiştiyse true. */
function isle_({ id, metin, bel }) {
  let u;
  try {
    u = JSON.parse(metin);
  } catch {
    u = null;
  }
  E.bel[id] = bel;
  if (!gecerli(u, id)) {
    delete E.temel[id];
    if (byId(id)) kirlet(id);
    return false;
  }
  const y = byId(id),
    t = E.temel[id] ? JSON.parse(E.temel[id]) : id === 'ayar' ? AYAR_ILK : undefined;
  E.temel[id] = metin;
  const koy = (o) => {
    if (id === 'ayar') S.settings = Object.assign(structuredClone(AYAR_ILK), o);
    else if (y) S.parties[S.parties.indexOf(y)] = o;
    else S.parties.push(o);
  };
  if (!y || !S.dirty.includes(id)) {
    if (y && esit(y, u)) return false;
    koy(u);
    return true;
  }
  const b = birlestir(t, y, u);
  if (esit({ ...b, upd: 0 }, { ...u, upd: 0 })) {
    temizle(id);
    koy(u);
  } else {
    b.upd = Math.max(Date.now(), b.upd + 1);
    koy(b);
  }
  return true;
}
async function cek() {
  const L = await uzak.liste(),
    yeni = Object.keys(L).filter((id) => L[id] !== E.bel[id]);
  for (const id of Object.keys(E.bel))
    if (!L[id]) {
      delete E.bel[id];
      delete E.temel[id];
      if (byId(id)) kirlet(id);
    }
  if (!yeni.length) return false;
  let d = false;
  for (const x of await uzak.getir(yeni)) d = isle_(x) || d;
  if (!cur()) S.cur = yakin()?.id || '';
  yerel();
  yazE();
  return d;
}
async function gonder() {
  for (const id of [...S.dirty]) {
    const o = byId(id);
    if (!o || o.ornek) {
      temizle(id);
      continue;
    }
    const m = JSON.stringify(o);
    if (E.temel[id] !== m || !E.bel[id]) {
      E.bel[id] = await uzak.yaz(id, m, E.bel[id] || null);
      E.temel[id] = m;
      yazE();
    }
    if (JSON.stringify(byId(id)) === m) temizle(id);
    yerel();
  }
}
/* Aynı anda tek eşitleme; çalışırken gelen istek bitince bir kez daha çalıştırır. */
function esitle() {
  if (!uzak) return Promise.resolve();
  if (calisan) {
    yeniden = true;
    return calisan;
  }
  clearTimeout(saatci);
  const depo = uzak;
  durumla('calisiyor');
  calisan = (async () => {
    try {
      for (let i = 0; ; i++) {
        if (await cek()) cizdir();
        try {
          await gonder();
          break;
        } catch (e) {
          if (!(e instanceof Cakisma) || i >= 5) throw e;
        }
      }
      if (uzak === depo) durumla('tamam');
    } catch (e) {
      if (uzak !== depo) return;
      if (e instanceof Yetki) durumla(e.kod === 401 ? 'oturum' : 'kural');
      else {
        durumla('bekliyor');
        planla(30000);
        if (!(e instanceof Ag) && !(e instanceof Cakisma)) console.warn('Eşitleme:', e);
      }
    }
  })().finally(() => {
    calisan = null;
    if (yeniden) {
      yeniden = false;
      if (uzak) planla(300);
    }
  });
  return calisan;
}
/* Uygulama öne gelince, internet dönünce ve açıkken dakikada bir bakılır. */
function kipDinle() {
  addEventListener('online', () => planla(300));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') planla(300);
  });
  setInterval(() => {
    if (document.visibilityState === 'visible' && durum.k !== 'kural' && durum.k !== 'oturum') planla(0);
  }, 60000);
}

export { Ag, Cakisma, Yetki, bagla, coz, durum, esitle, eskiHesap, hesabiUnut, kipDinle };
