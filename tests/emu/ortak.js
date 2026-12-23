/** Emülatör testlerinin yardımcıları: uydurma hesap açar, gerçek src/firestore.js'i emülatöre bağlar. */
import { vi } from 'vitest';

export const PROJE = 'demo-parti-avcilari';
export const TABAN = 'http://127.0.0.1:8080/v1';
const GIRIS = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo';

/** @returns {Promise<{uid: string, jeton: string}>} */
export async function hesap() {
  const email = `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}@example.com`;
  const r = await fetch(GIRIS, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: 'deneme123', returnSecureToken: true }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error('hesap açılamadı: ' + JSON.stringify(j));
  return { uid: j.localId, jeton: j.idToken };
}

/** Ayrı bir cihaz: modüllerin kendi kopyası. `istekler` giden isteklerin sırasıdır; `yazmadanOnce` ilk yazmadan önce bir kez çalışır. */
export async function cihaz(h) {
  vi.resetModules();
  const [veri, parti, es, fs] = await Promise.all([
    import('../../src/veri.js'),
    import('../../src/parti.js'),
    import('../../src/esitle.js'),
    import('../../src/firestore.js'),
  ]);
  const c = { ...veri, ...parti, ...es, istekler: [], yazmadanOnce: null };
  const al = async (url, o) => {
    const tur = url.endsWith(':commit') ? 'yaz' : url.endsWith(':batchGet') ? 'getir' : 'liste';
    if (tur === 'yaz' && c.yazmadanOnce) {
      const f = c.yazmadanOnce;
      c.yazmadanOnce = null;
      await f();
    }
    const r = await fetch(url, o);
    c.istekler.push(r.ok ? tur : `${tur} red`);
    return r;
  };
  c.depo = fs.firestoreDepo({ projectId: PROJE, uid: h.uid, belirtec: async () => h.jeton, taban: TABAN, al });
  c.bagla = () => es.bagla(c.depo, h.uid);
  c.degistir = (f) => {
    const p = veri.cur();
    f(p);
    veri.kaydet(p);
  };
  return c;
}
