import { describe, expect, test } from 'vitest';
import { birlestir } from '../src/birlestir.js';

const kop = (x, f) => {
  const k = structuredClone(x);
  f(k);
  k.upd += 1;
  return k;
};
const temel = {
  id: 'p1',
  upd: 100,
  title: 'Parti',
  cap: 0,
  sent: {},
  guests: [
    { id: 'a', name: 'Ayşe', st: 'none', at: 0, pays: [] },
    { id: 'b', name: 'Barış', st: 'yes', at: 5, pays: [{ a: 50, t: 1 }] },
  ],
  items: [{ id: 'i1', k: 'buz', n: 'Buz', q: 5, by: '' }],
  exp: [],
  draw: null,
};

describe('birleştirme', () => {
  test('iki cihazdaki ayrı değişikliklerin ikisi de kalır', () => {
    const y = kop(temel, (p) => {
      p.guests[0].st = 'yes';
      p.guests[0].at = 9;
      p.sent.davet = 7;
    });
    const u = kop(temel, (p) => {
      p.guests[1].pays.push({ a: 100, t: 2 });
      p.exp.push({ id: 'e1', n: 'Market', a: 300 });
      p.items[0].by = 'b';
    });
    for (const [s, k] of [
      [y, u],
      [u, y],
    ]) {
      const b = birlestir(temel, s, k);
      expect(b.guests[0]).toMatchObject({ st: 'yes', at: 9 });
      expect(b.guests[1].pays.map((x) => x.a)).toEqual([50, 100]);
      expect(b.exp).toHaveLength(1);
      expect(b.items[0].by).toBe('b');
      expect(b.sent).toEqual({ davet: 7 });
    }
  });
  test('aynı anda eklenen davetli ve ödemelerin ikisi de kalır', () => {
    const y = kop(temel, (p) => {
      p.guests.push({ id: 'c', name: 'Cem', pays: [] });
      p.guests[1].pays.push({ a: 20, t: 3 });
    });
    const u = kop(temel, (p) => {
      p.guests.push({ id: 'd', name: 'Derya', pays: [] });
      p.guests[1].pays.push({ a: 30, t: 4 });
    });
    const b = birlestir(temel, y, u);
    expect(b.guests.map((g) => g.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(b.guests[1].pays.map((x) => x.a)).toEqual([50, 20, 30]);
  });
  test('aynı alan iki yerde değiştiyse kaydı yeni olan kazanır', () => {
    const y = kop(temel, (p) => {
      p.title = 'Telefon';
    });
    const u = kop(temel, (p) => {
      p.title = 'Bilgisayar';
      p.upd = 500;
    });
    expect(birlestir(temel, y, u).title).toBe('Bilgisayar');
    expect(birlestir(temel, u, y).title).toBe('Bilgisayar');
  });
  test('silinen öğe: öteki dokunmadıysa silinir, değiştirdiyse kalır', () => {
    const sil = kop(temel, (p) => {
      p.guests.splice(1, 1);
    });
    expect(
      birlestir(
        temel,
        sil,
        kop(temel, (p) => {
          p.title = 'X';
        }),
      ).guests,
    ).toHaveLength(1);
    expect(
      birlestir(
        temel,
        sil,
        kop(temel, (p) => {
          p.guests[1].plus = 1;
        }),
      ).guests,
    ).toHaveLength(2);
  });
  test('silinen parti: öteki dokunmadıysa silinir, değiştirdiyse geri gelir', () => {
    const sil = { id: 'p1', upd: 300, deleted: true };
    expect(birlestir(temel, sil, temel).deleted).toBe(true);
    expect(
      birlestir(
        temel,
        kop(temel, (p) => {
          p.cap = 9;
        }),
        sil,
      ),
    ).toMatchObject({ cap: 9, title: 'Parti' });
  });
  test('ayrı cihazlarda hesaplanan aynı ürün iki kez yazılmaz', () => {
    const t = { ...temel, items: [] };
    const y = kop(t, (p) => p.items.push({ id: 'x1', k: 'su', n: 'Su', q: 5 }));
    const u = kop(t, (p) => p.items.push({ id: 'x2', k: 'su', n: 'Su', q: 8 }));
    expect(birlestir(t, y, u).items).toHaveLength(1);
  });
  test('iki ayrı çekiliş karışmaz; aynı çekilişte bakanlar birleşir', () => {
    const y = kop(temel, (p) => {
      p.draw = { m: { a: 'b', b: 'a' }, s: {} };
    });
    const u = kop(temel, (p) => {
      p.draw = { m: { a: 'c', b: 'a', c: 'b' }, s: { a: true } };
      p.upd = 900;
    });
    expect(birlestir(temel, y, u).draw).toEqual(u.draw);
    const y2 = kop(u, (p) => {
      p.draw.s.b = true;
    });
    const u2 = kop(u, (p) => {
      p.draw.s.c = true;
    });
    expect(birlestir(u, y2, u2).draw.s).toEqual({ a: true, b: true, c: true });
  });
  test("ayarlar: boş yeni cihaz buluttaki IBAN'ı silmez", () => {
    const ilk = { id: 'ayar', upd: 0, name: '', iban: '', tpl: {} };
    const y = { ...ilk, name: 'Ben', upd: 900 };
    const u = { ...ilk, name: 'Eski', iban: 'TR00', tpl: { davet: 'x' }, upd: 100 };
    expect(birlestir(ilk, y, u)).toMatchObject({ name: 'Ben', iban: 'TR00', tpl: { davet: 'x' } });
  });
});
