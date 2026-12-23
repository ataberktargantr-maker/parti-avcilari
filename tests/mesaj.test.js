import { expect, test } from 'vitest';
import { MSJ, doldur } from '../src/mesaj.js';
import { ornekParti } from '../src/ornek.js';
import { S } from '../src/veri.js';
import { parti } from './yardimci.js';

test('örnek partide bütün mesajlar dolar, boş alan kalmaz', () => {
  const p = ornekParti();
  for (const k of Object.keys(MSJ)) {
    const m = doldur(k, p, { isim: 'Elif', borc: '100 ₺' });
    expect(m.length, k).toBeGreaterThan(20);
    expect(m, k).not.toMatch(/[{}]|undefined|NaN|null/);
  }
});
test('boş alanın satırı ve listesi boş başlık mesajdan düşer', () => {
  S.settings.iban = '';
  const p = parti([['Elif Kaya', { st: 'none' }]], { place: 'Bizim ev', lcv: '' });
  const m = doldur('davet', p);
  expect(m).not.toMatch(/Kıyafet:|Son cevap günü/);
  expect(doldur('borc', p)).not.toMatch(/IBAN|Ödeyecekler/);
});
test('son cevap günü davette ve hatırlatmada yazar', () => {
  const p = parti([['Elif Kaya', { st: 'none' }]], { date: '2099-06-20', lcv: '2099-06-17' });
  expect(doldur('davet', p)).toContain('Son cevap günü: 17 Haziran Çarşamba');
  expect(doldur('hatirlat', p)).toContain('Çarşamba akşamına kadar');
});
test('adres sonradan gidecekse davette adres yoktur, son bilgilerde vardır', () => {
  const p = parti([], { place: 'Bizim ev', addr: 'Gizli Sokak 5', later: true });
  expect(doldur('davet', p)).not.toContain('Gizli Sokak');
  expect(doldur('bilgi', p)).toContain('Gizli Sokak 5');
});
