/** firestore.rules, gerçek Firestore emülatöründe. */
import { beforeAll, describe, expect, test } from 'vitest';
import { PROJE, TABAN, hesap } from './ortak.js';

const KOK = `${TABAN}/projects/${PROJE}/databases/(default)/documents`;
async function istek(yontem, yol, h, fields) {
  const r = await fetch(`${KOK}/${yol}`, {
    method: yontem,
    headers: { 'content-type': 'application/json', ...(h ? { authorization: 'Bearer ' + h.jeton } : {}) },
    body: fields && JSON.stringify({ fields }),
  });
  return r.status;
}
const kayit = (ek = {}) => ({ upd: { integerValue: '1' }, data: { stringValue: '{"id":"p1"}' }, ...ek });
let a, b, yol;
beforeAll(async () => {
  [a, b] = await Promise.all([hesap(), hesap()]);
  yol = `users/${a.uid}/parti`;
  expect(await istek('PATCH', `${yol}/p1`, a, kayit())).toBe(200);
});

describe('izin kuralı', () => {
  test('giriş yapan kendi partisini yazar, okur, listeler ve siler', async () => {
    expect(await istek('PATCH', `${yol}/p2`, a, kayit())).toBe(200);
    expect(await istek('PATCH', `${yol}/p2`, a, kayit({ upd: { integerValue: '2' } }))).toBe(200);
    expect(await istek('GET', `${yol}/p2`, a)).toBe(200);
    expect(await istek('GET', yol, a)).toBe(200);
    expect(await istek('DELETE', `${yol}/p2`, a)).toBe(200);
  });
  test('başka hesabın partisi okunamaz ve yazılamaz', async () => {
    expect(await istek('GET', `${yol}/p1`, b)).toBe(403);
    expect(await istek('GET', yol, b)).toBe(403);
    expect(await istek('PATCH', `${yol}/p1`, b, kayit())).toBe(403);
    expect(await istek('PATCH', `${yol}/yeni`, b, kayit())).toBe(403);
    expect(await istek('DELETE', `${yol}/p1`, b)).toBe(403);
  });
  test('girişsiz erişim reddedilir', async () => {
    expect(await istek('GET', `${yol}/p1`)).toBe(403);
    expect(await istek('GET', yol)).toBe(403);
    expect(await istek('PATCH', `${yol}/p1`, null, kayit())).toBe(403);
    expect(await istek('DELETE', `${yol}/p1`)).toBe(403);
  });
  test('beklenmeyen kayıt reddedilir: fazla alan, yanlış tür, bozuk kimlik, çok büyük', async () => {
    expect(await istek('PATCH', `${yol}/p3`, a, kayit({ tel: { stringValue: 'x' } }))).toBe(403);
    expect(await istek('PATCH', `${yol}/p3`, a, kayit({ upd: { stringValue: '1' } }))).toBe(403);
    expect(await istek('PATCH', `${yol}/P-3`, a, kayit())).toBe(403);
    expect(await istek('PATCH', `${yol}/p3`, a, kayit({ data: { stringValue: 'x'.repeat(900_001) } }))).toBe(403);
  });
  test('partiler dışında hiçbir yer açık değil', async () => {
    expect(await istek('PATCH', `users/${a.uid}/baska/p1`, a, kayit())).toBe(403);
    expect(await istek('PATCH', 'pub/p1', a, kayit())).toBe(403);
    expect(await istek('GET', `users/${a.uid}`, a)).toBe(403);
  });
});
