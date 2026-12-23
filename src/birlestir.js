/*
 * Üç yönlü birleştirme: son eşitlenen hâl (temel), bu cihaz (yerel), bulut (uzak).
 * - Yalnız bir taraf değiştirdiyse o tarafın değeri kalır.
 * - Kimlikli diziler (davetli, ürün, masraf, ödeme…) öğe öğe birleşir; iki cihazda eklenenlerin ikisi de kalır.
 * - Bir tarafın sildiğini öteki taraf değiştirdiyse değişen kalır (veri kaybolmasın).
 * - İki taraf aynı alanı değiştirdiyse kaydı daha yeni olan taraf kazanır.
 */
const nesne = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
function esit(a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => esit(x, b[i]));
  if (nesne(a) && nesne(b)) {
    const k = Object.keys(a),
      m = Object.keys(b);
    return k.length === m.length && k.every((x) => Object.hasOwn(b, x) && esit(a[x], b[x]));
  }
  return false;
}
/* Hesaplanan ürünler türüyle (k), ödemeler zamanıyla (t), gerisi id ile tanınır. */
const anahtar = (x) =>
  nesne(x) ? (x.k ? 'k:' + x.k : x.id ? 'i:' + x.id : typeof x.t === 'number' ? 't:' + x.t + ':' + x.a : null) : null;
const anahtarli = (a) => Array.isArray(a) && a.every((x) => anahtar(x) !== null);
/* Çekiliş bölünmez: iki ayrı çekiliş karışırsa biri kendini çekebilir ya da iki kişi aynı ismi çeker. */
function cekilis(y, u, yerelYeni) {
  if (y && u && esit(y.m, u.m)) return { m: y.m, s: { ...u.s, ...y.s } };
  return yerelYeni ? y : u;
}
function birles(t, y, u, yeni) {
  if (esit(y, u)) return y;
  if (esit(t, y)) return u;
  if (esit(t, u)) return y;
  if (y === undefined) return u;
  if (u === undefined) return y;
  if (nesne(y) && nesne(u)) {
    const o = {};
    for (const k of new Set([...Object.keys(y), ...Object.keys(u)])) {
      const v =
        k === 'draw'
          ? esit(t?.draw, y.draw)
            ? u.draw
            : esit(t?.draw, u.draw)
              ? y.draw
              : cekilis(y.draw, u.draw, yeni)
          : birles(nesne(t) ? t[k] : undefined, y[k], u[k], yeni);
      if (v !== undefined) o[k] = v;
    }
    return o;
  }
  if (anahtarli(y) && anahtarli(u)) {
    const M = (a) => new Map((anahtarli(a) ? a : []).map((x) => [anahtar(x), x])),
      T = M(t),
      Y = M(y),
      U = M(u),
      o = [];
    for (const k of new Set([...Y.keys(), ...U.keys()])) {
      const v = birles(T.get(k), Y.get(k), U.get(k), yeni);
      if (v !== undefined) o.push(v);
    }
    return o;
  }
  return yeni ? y : u;
}
/* Bir partiyi ya da ayarları birleştirir. Silinmiş parti {id,upd,deleted:true} olarak durur. */
function birlestir(temel, yerel, uzak) {
  const upd = Math.max(yerel.upd || 0, uzak.upd || 0);
  if (yerel.deleted || uzak.deleted) {
    if (yerel.deleted && uzak.deleted) return uzak;
    const [silen, duran] = yerel.deleted ? [yerel, uzak] : [uzak, yerel];
    return temel && esit({ ...temel, upd: 0 }, { ...duran, upd: 0 }) ? { ...silen, upd } : { ...duran, upd };
  }
  const b = birles({ ...temel, upd: 0 }, { ...yerel, upd: 0 }, { ...uzak, upd: 0 }, (yerel.upd || 0) >= (uzak.upd || 0));
  return { ...b, upd };
}

export { birlestir, esit, nesne };
