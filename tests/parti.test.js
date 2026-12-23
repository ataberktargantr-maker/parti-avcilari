import { beforeEach, describe, expect, test } from 'vitest';
import { bankaOku, hesap, listeOku, miktar, sayi, yedek } from '../src/parti.js';
import { S } from '../src/veri.js';
import { para, tl } from '../src/yardimci.js';
import { parti, satir } from './yardimci.js';

beforeEach(() => void (S.settings.round = 5));

test('para: Türkçe yazımlar', () => {
  expect(['1.250', '1.250,50', '350', '12,5', '12.5', ''].map(para)).toEqual([1250, 1250.5, 350, 12.5, 12.5, 0]);
  expect(tl(1250.5)).toBe('1.250,50\u00a0₺');
});

describe('masraf', () => {
  const kur = (ek) => {
    const p = parti(
      [
        ['Ayşe Ak', { st: 'yes' }],
        ['Cem Can', { st: 'yes', plus: 1, drink: false }],
        ['Eda Er', { st: 'no', pay: 'evet' }],
        ['Gül Gün', { st: 'yes', pay: 'hayir' }],
        ['Hakan Han', { st: 'none' }],
      ],
      ek,
    );
    p.exp = [
      { id: '1', n: 'Market', a: 1000, by: p.guests[0].id, kim: 'herkes' },
      { id: '2', n: 'İçki', a: 600, by: p.guests[1].id, kim: 'icen' },
    ];
    return p;
  };
  test('varsayılan: yalnız gelenler; geç iptal öder, içmeyen içkiye girmez, +1 iki pay', () => {
    const h = hesap(kur());
    expect(h.kisi).toBe(5);
    expect(h.top).toBe(1600);
    expect(['Ben', 'Ayşe Ak', 'Cem Can', 'Eda Er'].map((a) => [satir(h, a).pay, satir(h, a).net])).toEqual([
      [400, 0],
      [400, -200],
      [400, 400],
      [400, 400],
    ]);
    expect(satir(h, 'Hakan Han')).toBeUndefined();
    expect(satir(h, 'Gül Gün')).toBeUndefined();
  });
  test('bütün davetliler seçilince cevap vermeyen de öder, "ödemez" yine ödemez', () => {
    const h = hesap(kur({ kime: 'davetli' }));
    expect(satir(h, 'Hakan Han').pay).toBeGreaterThan(0);
    expect(satir(h, 'Gül Gün')).toBeUndefined();
    expect(h.hedef).toBeGreaterThanOrEqual(h.top);
  });
  test('sabit ücret: içmeyene ayrı tutar', () => {
    const h = hesap(kur({ mode: 'sabit', fixed: 500, soft: 300 }));
    expect(satir(h, 'Ayşe Ak').pay).toBe(500);
    expect(satir(h, 'Cem Can').pay).toBe(600);
  });
  test('paylar yukarı yuvarlanır, toplam hiçbir zaman masrafın altında kalmaz', () => {
    for (const r of [1, 5, 10, 50])
      for (const a of [1, 99, 1001, 7777.77]) {
        S.settings.round = r;
        const p = kur();
        p.exp[0].a = a;
        const h = hesap(p);
        expect(h.hedef).toBeGreaterThanOrEqual(h.top - 0.01);
        for (const x of h.rows) expect(x.pay % r).toBe(0);
      }
  });
  test('ödenen, harcanan ve kalan birbirini tutar', () => {
    const p = kur();
    p.guests[2].pays.push({ a: 150, t: 1 });
    const h = hesap(p);
    for (const r of h.rows.filter((r) => !r.g.me)) expect(r.net + r.verdi + r.od).toBeCloseTo(r.pay);
  });
});

test('kontenjan: sığmayan ilk kişiden sonrası sırayla yedek', () => {
  const p = parti(
    [
      ['A A', { st: 'yes', plus: 1 }],
      ['B B', { st: 'yes', plus: 1 }],
      ['C C', { st: 'yes' }],
    ],
    { cap: 4 },
  );
  expect([...yedek(p).values()]).toEqual([1, 2]);
  expect(sayi(p).var).toBe(3);
});

test('miktar: içki yalnız içenlere göre, içkisiz partide hiç yok', () => {
  const p = parti();
  const m = Object.fromEntries(miktar(p, 13, 10, 6).map((x) => [x.k, x.q]));
  expect(m).toMatchObject({ bira: 36, sarap: 3, sert: 1, su: 7, buz: 7 });
  p.alcohol = false;
  expect(miktar(p, 13, 0, 6).some((x) => x.cat === 'icki')).toBe(false);
});

describe('yapıştırılan liste', () => {
  const p = parti([['Elif Kaya'], ['Onur Aksoy'], ['Can Yıldız'], ['Gizem Uçar'], ['Tolga Er'], ['Kerem Polat'], ['İrem Çelik']]);
  const oku = (t) => listeOku(t, p).map((o) => [o.name, o.g?.name || null, o.st, o.plus]);
  test('numaralı liste; başlık satırları ve boş numaralar atlanır', () => {
    expect(
      oku(
        'Yılbaşı partisi\n31 Aralık Perşembe, 21:00\nYer: Moda\n1- Elif\n2- Onur Aksoy +1\n3- Can Y. (belki)\n4- Gizem gelemiyorum\n5- Ahmet Işık ✅\n6- \n7-',
      ),
    ).toEqual([
      ['Elif', 'Elif Kaya', 'yes', 0],
      ['Onur Aksoy', 'Onur Aksoy', 'yes', 1],
      ['Can Y', 'Can Yıldız', 'maybe', 0],
      ['Gizem', 'Gizem Uçar', 'no', 0],
      ['Ahmet Işık', null, 'yes', 0],
    ]);
  });
  test('WhatsApp mesajları ve davet sayfasından gelen cevap', () => {
    const t = `[10.12.2026 21:03] Tolga Er: ben varım +1
[21:04, 10.12.2026] Kerem Polat: maalesef gelemiyorum
10.12.2026 21:05 - Elif Kaya: harika olacak
[10.12.2026 21:06] İrem Çelik: belki, haber veririm
LCV · Derya Su · Geliyor · +2 · İçki: içmiyor · Getiriyor: Buz, Kuruyemiş · Not: gluten`;
    expect(oku(t)).toEqual([
      ['Tolga Er', 'Tolga Er', 'yes', 1],
      ['Kerem Polat', 'Kerem Polat', 'no', 0],
      ['İrem Çelik', 'İrem Çelik', 'maybe', 0],
      ['Derya Su', null, 'yes', 2],
    ]);
    expect(listeOku(t, p)[3]).toMatchObject({ drink: false, bring: ['Buz', 'Kuruyemiş'], diet: 'gluten' });
  });
});

test('banka bildirimi: gelen para eşleşir, giden para ve yabancı isim eşleşmez', () => {
  const p = parti([
    ['Elif Kaya', { st: 'yes' }],
    ['Mert Demir', { st: 'yes' }],
  ]);
  p.exp = [{ id: '1', n: 'Market', a: 900, by: p.guests[0].id, kim: 'herkes' }];
  const r = bankaOku(
    "ELİF KAYA'dan 300,00 TL FAST geldi. Bakiye 9.000,00 TL\nMERT DEMİR hesabına 100,00 TL gönderildi\nAHMET TAŞ'tan 50 TL geldi",
    p,
  );
  expect(r.map((x) => [x.g?.name || x.neden, x.a])).toEqual([
    ['Elif Kaya', 300],
    ['giden para', undefined],
    ['isim bulunamadı', 50],
  ]);
});
