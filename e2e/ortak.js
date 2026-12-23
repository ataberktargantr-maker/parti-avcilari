import { test as temel, expect } from '@playwright/test';

/** Sayfada hata oluşursa test düşer. */
export const test = temel.extend({
  page: async ({ page }, use) => {
    const hata = [];
    page.on('pageerror', (e) => hata.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && !/ERR_INTERNET_DISCONNECTED/.test(m.text()) && hata.push(m.text()));
    await use(page);
    expect(hata, 'konsol temiz').toEqual([]);
  },
});
export { expect };

export const sekme = (p, ad) => p.getByRole('navigation', { name: 'Bölümler' }).getByRole('button', { name: ad, exact: true }).click();
export const pencere = (p) => p.locator('#sheet');
export async function ornek(p) {
  await p.goto('/');
  await p.getByRole('button', { name: 'Örnek partiyi aç' }).click();
  await expect(p.getByRole('heading', { level: 1 })).toHaveText('Yılbaşı partisi');
}
export async function yeni(p, tur = 'Ev partisi', yer = 'Moda') {
  await p.getByRole('button', { name: new RegExp('^' + tur) }).click();
  const ad = p.getByLabel(/Senin adın/);
  if (await ad.count()) await ad.fill('Organizatör');
  await p.getByLabel(/^Yer/).fill(yer);
  await pencere(p).getByRole('button', { name: 'Kaydet' }).click();
  await expect(pencere(p)).toBeHidden();
}
export async function davetliEkle(p, metin) {
  await sekme(p, 'Liste');
  await p.getByRole('button', { name: 'Davetli ekle' }).click();
  await p.getByLabel(/İsimler/).fill(metin);
  await pencere(p).getByRole('button', { name: 'Ekle', exact: true }).click();
}
export const tasma = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
/** Görünen düğmelerden 44 px'ten küçük olanlar. */
export const kucukler = (p) =>
  p.evaluate(() =>
    [...document.querySelectorAll('button,a.b,input:not([type=checkbox]),select,summary')]
      .map((e) => [e.textContent.trim().slice(0, 30) || e.name || e.ariaLabel, e.getBoundingClientRect()])
      .filter(([, r]) => r.width && (r.height < 43.5 || r.width < 43.5))
      .map(([t, r]) => `${t} ${Math.round(r.width)}×${Math.round(r.height)}`),
  );
