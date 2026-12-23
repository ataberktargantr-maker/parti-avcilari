/**
 * Bellek içi Firestore REST taklidi: liste, batchGet ve ön koşullu commit. Birim ve uçtan uca testler kullanır.
 * Gerçek izin kurallarını denemez; kuralların testi halisaha deposundaki Firebase emülatöründe durur.
 */
export function sahteFirestore() {
  const belgeler = new Map();
  let saat = 0;
  const zaman = () => new Date(Date.UTC(2026, 0, 1) + ++saat).toISOString();
  const b = { belgeler, kapali: false, durum: 0, yazmadanOnce: null, sayac: { liste: 0, getir: 0, yaz: 0 } };
  /** @returns {Promise<{status:number, body:unknown}>} */
  b.istek = async (url, yontem, govde) => {
    if (b.durum) return { status: b.durum, body: {} };
    const yol = decodeURIComponent(new URL(url).pathname).replace(/^\/v1\//, '');
    if (yontem === 'GET') {
      b.sayac.liste++;
      const documents = [...belgeler]
        .filter(([n]) => n.startsWith(yol + '/'))
        .map(([name, d]) => ({ name, updateTime: d.updateTime, fields: { upd: d.fields.upd } }));
      return { status: 200, body: documents.length ? { documents } : {} };
    }
    if (yol.endsWith(':batchGet')) {
      b.sayac.getir++;
      return {
        status: 200,
        body: govde.documents.map((n) => (belgeler.has(n) ? { found: { name: n, ...belgeler.get(n) } } : { missing: n })),
      };
    }
    if (yol.endsWith(':commit')) {
      await b.yazmadanOnce?.();
      const [{ update, currentDocument: k }] = govde.writes;
      const var_ = belgeler.get(update.name);
      if (k.exists === false && var_) return { status: 409, body: { error: { status: 'ALREADY_EXISTS' } } };
      if (k.updateTime && var_?.updateTime !== k.updateTime) return { status: 400, body: { error: { status: 'FAILED_PRECONDITION' } } };
      b.sayac.yaz++;
      const updateTime = zaman();
      belgeler.set(update.name, { fields: update.fields, updateTime });
      return { status: 200, body: { writeResults: [{ updateTime }] } };
    }
    return { status: 404, body: {} };
  };
  b.fetch = async (url, o = {}) => {
    if (b.kapali) throw new TypeError('Failed to fetch');
    const r = await b.istek(url, o.method || 'GET', o.body && JSON.parse(o.body));
    return new Response(JSON.stringify(r.body), { status: r.status });
  };
  return b;
}
