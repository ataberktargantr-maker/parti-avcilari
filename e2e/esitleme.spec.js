import { sahteFirestore } from '../tests/sahte-firestore.js';
import { davetliEkle, expect, pencere, sekme, test, yeni } from './ortak.js';

const bagla = (context, bulut) =>
  context.route('https://firestore.googleapis.com/**', async (r) => {
    if (bulut.kapali) return r.abort();
    const y = await bulut.istek(r.request().url(), r.request().method(), r.request().postDataJSON());
    await r.fulfill({ status: y.status, json: y.body, headers: { 'access-control-allow-origin': '*' } });
  });
async function gir(p) {
  await p.getByRole('button', { name: 'Ayarlar' }).click();
  await p.getByRole('button', { name: 'Google ile gir' }).click();
}
async function kapat(p) {
  await pencere(p).getByRole('button', { name: 'Kapat' }).click();
}
async function esitle(p) {
  await p.getByRole('button', { name: 'Ayarlar' }).click();
  await p.getByRole('button', { name: 'Şimdi eşitle' }).click();
  await expect(p.getByText(/^Eşitlendi, /)).toBeVisible();
  await kapat(p);
}

test('telefon ve bilgisayar aynı partide birlikte çalışır', async ({ page, context, browser }) => {
  const bulut = sahteFirestore();
  await bagla(context, bulut);
  await page.goto('/');
  await yeni(page);
  await gir(page);
  await expect(page.getByText(/^Eşitlendi, /)).toBeVisible();
  await kapat(page);

  const pc = await browser.newContext({ baseURL: 'http://localhost:4174', locale: 'tr-TR', viewport: { width: 1200, height: 800 } });
  await bagla(pc, bulut);
  const b = await pc.newPage();
  await b.goto('/');
  await gir(b);
  await expect(b.getByText(/^Eşitlendi, /)).toBeVisible();
  await kapat(b);
  await expect(b.getByRole('heading', { level: 1 })).toHaveText('Ev partisi');

  await davetliEkle(page, 'Elif Kaya');
  await davetliEkle(b, 'Mert Demir');
  await esitle(page);
  await esitle(b);
  await esitle(page);
  for (const x of [page, b]) {
    await sekme(x, 'Liste');
    await expect(x.getByRole('group', { name: 'Elif Kaya durumu' })).toBeVisible();
    await expect(x.getByRole('group', { name: 'Mert Demir durumu' })).toBeVisible();
  }
  await pc.close();
});

test('oturum yenilemede kalır; çıkışta cihazdan silinir, girince geri gelir', async ({ page, context }) => {
  const bulut = sahteFirestore();
  await bagla(context, bulut);
  await page.goto('/');
  await yeni(page);
  await gir(page);
  await expect(page.getByText(/^Eşitlendi, /)).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Ayarlar' }).click();
  await expect(page.getByText('organizator@example.com')).toBeVisible();
  await page.getByRole('button', { name: 'Çıkış yap' }).click();
  await page.getByRole('button', { name: 'Çık ve cihazdan sil' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('İlk partini kur');
  await gir(page);
  await expect(page.getByText(/^Eşitlendi, /)).toBeVisible();
  await kapat(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ev partisi');
});

test('izin kuralı eksikse söyler, uygulama çalışmaya devam eder', async ({ page, context }) => {
  const bulut = sahteFirestore();
  bulut.durum = 403;
  await context.route('https://firestore.googleapis.com/**', (r) => r.fulfill({ status: 200, json: {} }));
  await bagla(context, bulut);
  await page.goto('/');
  await yeni(page);
  page.removeAllListeners('console'); // 403 tarayıcı konsoluna kendiliğinden düşer
  await gir(page);
  await expect(page.getByText(/izin kuralı eklenmemiş olabilir/)).toBeVisible();
  await kapat(page);
  await davetliEkle(page, 'Elif Kaya');
  await expect(page.getByRole('group', { name: 'Elif Kaya durumu' })).toBeVisible();
});
