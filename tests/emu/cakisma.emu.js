/** src/firestore.js ve eşitleme motoru, gerçek Firestore emülatörüne karşı. */
import { describe, expect, test } from 'vitest';
import { cihaz, hesap } from './ortak.js';

const metin = (upd) => JSON.stringify({ id: 'p1', upd, guests: [] });

describe('çakışan yazma', () => {
  test('eski belirteçle ya da "yeni kayıt" diye yazma reddedilir, buluttaki kayıt bozulmaz', async () => {
    const { depo, Cakisma } = await cihaz(await hesap());
    const ilk = await depo.yaz('p1', metin(1), null),
      son = await depo.yaz('p1', metin(2), ilk);
    await expect(depo.yaz('p1', metin(3), ilk)).rejects.toBeInstanceOf(Cakisma);
    await expect(depo.yaz('p1', metin(3), null)).rejects.toBeInstanceOf(Cakisma);
    expect(await depo.liste()).toEqual({ p1: son });
    expect(await depo.getir(['p1', 'yok'])).toEqual([{ id: 'p1', metin: metin(2), bel: son }]);
  });
  test('okuma ile yazma arasında öteki cihaz yazarsa yeniden okur ve birleştirir', async () => {
    const h = await hesap(),
      a = await cihaz(h),
      b = await cihaz(h);
    await a.bagla();
    const p = a.yeniParti('ev');
    a.S.parties.push(p);
    a.S.cur = p.id;
    a.kaydet(p);
    await a.esitle();
    await b.bagla();
    expect(b.cur()?.id).toBe(p.id);

    b.degistir((x) => x.guests.push(b.kisi('Mert Demir', { st: 'yes' })));
    a.degistir((x) => x.guests.push(a.kisi('Elif Kaya', { st: 'yes' })));
    a.istekler.length = 0;
    a.yazmadanOnce = () => b.esitle();
    await a.esitle();
    expect(a.istekler).toEqual(['liste', 'yaz red', 'liste', 'getir', 'yaz']);
    await b.esitle();
    for (const c of [a, b]) {
      expect(c.cur().guests.map((g) => g.name)).toEqual(expect.arrayContaining(['Elif Kaya', 'Mert Demir']));
      expect(c.S.dirty).toEqual([]);
      expect(c.durum.k).toBe('tamam');
    }
  });
});
