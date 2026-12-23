/*
 * Firestore REST istemcisi (SDK'sız). Her parti ve ayarlar ayrı belge: users/{uid}/parti/{kimlik}
 *   alanlar: upd (tam sayı), data (JSON metni). Yazmalar ön koşulludur (updateTime).
 */
import { Ag, Cakisma, Yetki } from './esitle.js';

function firestoreDepo({
  projectId,
  uid,
  belirtec,
  taban = 'https://firestore.googleapis.com/v1',
  al = (...a) => fetch(...a),
  sure = 20000,
}) {
  const db = `projects/${encodeURIComponent(projectId)}/databases/(default)/documents`,
    kok = `${db}/users/${encodeURIComponent(uid)}/parti`,
    kimlik = (n) => decodeURIComponent(n.split('/').pop());
  async function cagir(yol, govde, yenile = false) {
    let b;
    try {
      b = await belirtec(yenile);
    } catch (e) {
      const k = e?.code || '';
      if (/invalid-refresh-token|invalid-user-token|user-token-expired|user-disabled|signed-out/.test(k)) throw new Yetki(401);
      throw new Ag();
    }
    let r;
    try {
      r = await al(`${taban}/${yol}`, {
        method: govde ? 'POST' : 'GET',
        body: govde ? JSON.stringify(govde) : undefined,
        headers: { authorization: 'Bearer ' + b, ...(govde ? { 'content-type': 'application/json' } : {}) },
        signal: AbortSignal.timeout(sure),
      });
    } catch {
      throw new Ag();
    }
    /* Belirtecin süresi dolmuş olabilir: bir kez yenileyip yeniden dene. */
    if (r.status === 401 || r.status === 403) {
      if (!yenile) return cagir(yol, govde, true);
      throw new Yetki(r.status);
    }
    if (r.status === 429 || r.status >= 500) throw new Ag(r.status);
    return r;
  }
  return {
    async liste() {
      const o = {};
      let t = '';
      do {
        const r = await cagir(`${kok}?pageSize=300&mask.fieldPaths=upd${t ? '&pageToken=' + encodeURIComponent(t) : ''}`);
        if (!r.ok) throw new Ag(r.status);
        const j = await r.json();
        for (const d of j.documents || []) o[kimlik(d.name)] = d.updateTime;
        t = j.nextPageToken || '';
      } while (t);
      return o;
    },
    async getir(ids) {
      const o = [];
      for (let i = 0; i < ids.length; i += 40) {
        const r = await cagir(`${db}:batchGet`, { documents: ids.slice(i, i + 40).map((x) => `${kok}/${encodeURIComponent(x)}`) });
        if (!r.ok) throw new Ag(r.status);
        for (const { found: d } of await r.json())
          if (d) o.push({ id: kimlik(d.name), metin: d.fields?.data?.stringValue ?? '', bel: d.updateTime });
      }
      return o;
    },
    async yaz(id, metin, bel) {
      const r = await cagir(`${db}:commit`, {
        writes: [
          {
            update: {
              name: `${kok}/${encodeURIComponent(id)}`,
              fields: { upd: { integerValue: String(Math.trunc(JSON.parse(metin).upd || 0)) }, data: { stringValue: metin } },
            },
            currentDocument: bel ? { updateTime: bel } : { exists: false },
          },
        ],
      });
      if (r.ok) {
        const j = await r.json(),
          t = j.writeResults?.[0]?.updateTime || j.commitTime;
        if (!t) throw new Ag(r.status);
        return t;
      }
      const s = (await r.json().catch(() => ({})))?.error?.status;
      if (r.status === 409 || r.status === 412 || r.status === 404 || s === 'FAILED_PRECONDITION' || s === 'ALREADY_EXISTS')
        throw new Cakisma();
      throw new Ag(r.status);
    },
  };
}

export { firestoreDepo };
