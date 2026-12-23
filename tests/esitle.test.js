import { beforeEach, describe, expect, test, vi } from 'vitest';
import { sahteFirestore } from './sahte-firestore.js';

/** Ayrı bir cihaz: modüllerin kendi kopyası, aynı buluta bağlı. */
async function cihaz(bulut, uid = 'u1') {
  vi.resetModules();
  const [veri, parti, es, fs] = await Promise.all([
    import('../src/veri.js'),
    import('../src/parti.js'),
    import('../src/esitle.js'),
    import('../src/firestore.js'),
  ]);
  const depo = fs.firestoreDepo({ projectId: 'demo', uid, belirtec: async () => 'x', al: bulut.fetch });
  const d = { ...veri, ...parti, ...es, depo, ciz: vi.fn(), bagla: () => es.bagla(depo, uid, { ciz: d.ciz }) };
  d.yeni = (t = 'Parti') => {
    const p = parti.yeniParti('ev');
    p.title = t;
    veri.S.parties.push(p);
    veri.S.cur = p.id;
    veri.kaydet(p);
    return p;
  };
  d.degistir = (f) => {
    const p = veri.cur();
    f(p);
    veri.kaydet(p);
  };
  return d;
}
let bulut;
beforeEach(() => void (bulut = sahteFirestore()));

describe('eşitleme', () => {
  test('bir cihazda açılan parti ötekine gelir; değişmeyen kayıt yeniden inmez', async () => {
    const a = await cihaz(bulut),
      b = await cihaz(bulut);
    await a.bagla();
    a.yeni('Yılbaşı');
    a.S.settings.iban = 'TR00';
    a.kaydet(a.S.settings);
    await a.esitle();
    await b.bagla();
    expect(b.cur().title).toBe('Yılbaşı');
    expect(b.S.settings.iban).toBe('TR00');
    expect(b.ciz).toHaveBeenCalled();
    const n = bulut.sayac.getir;
    await b.esitle();
    expect(bulut.sayac.getir).toBe(n);
    expect(a.S.dirty).toEqual([]);
    expect(b.durum.k).toBe('tamam');
  });
  test('internetsizken iki cihazda yapılan değişiklikler birleşir', async () => {
    const a = await cihaz(bulut),
      b = await cihaz(bulut);
    await a.bagla();
    a.yeni();
    await a.esitle();
    await b.bagla();
    bulut.kapali = true;
    a.degistir((p) => p.guests.push(a.kisi('Ayşe Ak', { st: 'yes' })));
    b.degistir((p) => p.exp.push({ id: 'e1', n: 'Market', a: 500, by: '', kim: 'herkes' }));
    await a.esitle();
    expect(a.durum.k).toBe('bekliyor');
    expect(a.S.dirty).toHaveLength(1);
    bulut.kapali = false;
    await a.esitle();
    await b.esitle();
    await a.esitle();
    for (const c of [a, b]) {
      expect(c.cur().guests.map((g) => g.name)).toContain('Ayşe Ak');
      expect(c.cur().exp).toHaveLength(1);
      expect(c.S.dirty).toEqual([]);
    }
    expect(JSON.stringify(a.cur())).toBe(JSON.stringify(b.cur()));
  });
  test('okuma ile yazma arasında bulut değişirse yeniden okuyup birleştirir', async () => {
    const a = await cihaz(bulut),
      b = await cihaz(bulut);
    await a.bagla();
    a.yeni();
    await a.esitle();
    await b.bagla();
    b.degistir((p) => (p.dress = 'Kırmızı'));
    a.degistir((p) => (p.place = 'Moda'));
    bulut.yazmadanOnce = async () => {
      bulut.yazmadanOnce = null;
      await b.esitle();
    };
    await a.esitle();
    expect(a.cur()).toMatchObject({ place: 'Moda', dress: 'Kırmızı' });
    await b.esitle();
    expect(b.cur()).toMatchObject({ place: 'Moda', dress: 'Kırmızı' });
  });
  test('silinen parti öteki cihazdan da kalkar', async () => {
    const a = await cihaz(bulut),
      b = await cihaz(bulut);
    await a.bagla();
    const p = a.yeni();
    await a.esitle();
    await b.bagla();
    expect(b.canli()).toHaveLength(1);
    a.S.parties[0] = { id: p.id, upd: p.upd, deleted: true };
    a.kaydet(a.S.parties[0]);
    await a.esitle();
    await b.esitle();
    expect(b.canli()).toHaveLength(0);
  });
  test('girişten önce açılmış partiler buluta çıkar, örnek parti çıkmaz', async () => {
    const a = await cihaz(bulut);
    a.yeni('Eski parti');
    const o = a.yeniParti('yilbasi');
    o.ornek = true;
    a.S.parties.push(o);
    a.kaydet(o);
    await a.bagla();
    expect([...bulut.belgeler.keys()].some((k) => k.endsWith(o.id))).toBe(false);
    expect(bulut.belgeler.size).toBe(1);
  });
  test('izin kuralı yoksa "kural", oturum kapandıysa "oturum"; veri cihazda kalır', async () => {
    const a = await cihaz(bulut);
    a.yeni();
    bulut.durum = 403;
    await a.bagla();
    expect(a.durum.k).toBe('kural');
    bulut.durum = 401;
    await a.esitle();
    expect(a.durum.k).toBe('oturum');
    expect(a.canli()).toHaveLength(1);
    expect(a.S.dirty).toHaveLength(1);
  });
  test('her hesap yalnız kendi yolunu kullanır', async () => {
    const a = await cihaz(bulut, 'u1'),
      b = await cihaz(bulut, 'u2');
    await a.bagla();
    a.yeni();
    await a.esitle();
    await b.bagla();
    expect(b.canli()).toHaveLength(0);
    expect([...bulut.belgeler.keys()].every((k) => k.includes('/users/u1/parti/'))).toBe(true);
  });
});
