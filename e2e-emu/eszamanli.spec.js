/**
 * İki ayrı tarayıcı, gerçek giriş ve Firestore kodu, gerçek izin kuralı (firestore.rules).
 * Uygulamanın Firebase'e giden istekleri emülatöre yönlendirilir; uygulama kodu değişmez. Google penceresi denenmez.
 */
import { devices, expect, test } from '@playwright/test';
import { davetliEkle, pencere, sekme, yeni } from '../e2e/ortak.js';

const SIFRE = 'deneme123';
const eposta = () => `parti${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}@example.com`;
const HEDEF = {
  'firestore.googleapis.com': 'http://127.0.0.1:8080',
  'identitytoolkit.googleapis.com': 'http://127.0.0.1:9099/identitytoolkit.googleapis.com',
  'securetoken.googleapis.com': 'http://127.0.0.1:9099/securetoken.googleapis.com',
};

const acik = [];
async function cihaz(browser, tur, ek = {}) {
  const ctx = await browser.newContext(
    tur === 'telefon'
      ? { viewport: { width: 360, height: 740 }, userAgent: devices['Pixel 7'].userAgent, isMobile: true, hasTouch: true, ...ek }
      : { viewport: { width: 1200, height: 800 } },
  );
  const c = { internet: true, hata: [], red: [], google: null };
  await ctx.route(/^https:/, async (r) => {
    const u = new URL(r.request().url()),
      hedef = HEDEF[u.host];
    if (!hedef) {
      await c.google;
      return r.abort();
    }
    if (!c.internet) return r.abort('internetdisconnected');
    const y = await r.fetch({ url: hedef + u.pathname + u.search });
    if (!y.ok()) c.red.push(`${y.status()} ${u.pathname}`);
    await r.fulfill({ response: y });
  });
  c.p = await ctx.newPage();
  c.p.on('pageerror', (e) => c.hata.push(String(e)));
  c.kapat = () => ctx.close();
  acik.push(c);
  await c.p.goto('/');
  return c;
}
test.afterEach(async () => {
  for (const c of acik.splice(0)) {
    expect(c.hata, 'sayfada hata yok').toEqual([]);
    await c.kapat();
  }
});

async function gir(p, e, dugme) {
  await p.getByRole('button', { name: 'Ayarlar' }).click();
  await p.getByText('E-posta ve şifreyle gir').click();
  await p.getByLabel('E-posta', { exact: true }).fill(e);
  await p.getByLabel('Şifre', { exact: true }).fill(SIFRE);
  await p.getByRole('button', { name: dugme, exact: true }).click();
  await expect(p.getByText(e)).toBeVisible();
  await expect(p.getByText(/^Eşitlendi, /)).toBeVisible();
  await pencere(p).getByRole('button', { name: 'Kapat' }).click();
}
async function esitle(p) {
  await p.getByRole('button', { name: 'Ayarlar' }).click();
  await p.getByRole('button', { name: 'Şimdi eşitle' }).click();
  await expect(p.getByText(/^Eşitlendi, /)).toBeVisible();
  await pencere(p).getByRole('button', { name: 'Kapat' }).click();
}
const davetli = (p, ad) => p.getByRole('group', { name: `${ad} durumu` });

test('telefon ve bilgisayar aynı partide birleşir', async ({ browser }) => {
  const e = eposta(),
    tel = await cihaz(browser, 'telefon'),
    pc = await cihaz(browser, 'bilgisayar');
  await yeni(tel.p);
  await gir(tel.p, e, 'Hesap aç');
  await gir(pc.p, e, 'Gir');
  await expect(pc.p.getByRole('heading', { level: 1 })).toHaveText('Ev partisi');

  /* İkisi de internetsizken ayrı davetli ekler; bağlantı ikisinde aynı anda döner. */
  tel.internet = pc.internet = false;
  await davetliEkle(tel.p, 'Elif Kaya');
  await davetliEkle(pc.p, 'Mert Demir');
  await expect(davetli(tel.p, 'Elif Kaya')).toBeVisible();
  await expect(davetli(pc.p, 'Mert Demir')).toBeVisible();
  await expect(davetli(tel.p, 'Mert Demir')).toHaveCount(0);
  tel.internet = pc.internet = true;
  await Promise.all([esitle(tel.p), esitle(pc.p)]);
  await esitle(tel.p);
  await esitle(pc.p);
  for (const { p } of [tel, pc]) {
    await sekme(p, 'Liste');
    await expect(davetli(p, 'Elif Kaya')).toBeVisible();
    await expect(davetli(p, 'Mert Demir')).toBeVisible();
  }

  /* Yenileyince oturum ve liste durur. */
  await pc.p.reload();
  await sekme(pc.p, 'Liste');
  await expect(davetli(pc.p, 'Elif Kaya')).toBeVisible();
  await esitle(pc.p);
  expect([...tel.red, ...pc.red].filter((x) => x.startsWith('403'))).toEqual([]);
});

test('başka hesap bu partiyi görmez', async ({ browser }) => {
  const a = await cihaz(browser, 'telefon'),
    b = await cihaz(browser, 'bilgisayar');
  await yeni(a.p);
  await gir(a.p, eposta(), 'Hesap aç');
  await gir(b.p, eposta(), 'Hesap aç');
  await expect(b.p.getByRole('heading', { level: 1 })).toHaveText('İlk partini kur');
});

test('Google düğmesi hazırlanırken yazılan e-posta ve şifre silinmez', async ({ browser }) => {
  const c = await cihaz(browser, 'telefon', { serviceWorkers: 'block' }),
    { p } = c;
  let birak;
  c.google = new Promise((r) => (birak = r));
  /* Yavaş bağlantı: giriş kodu da Google da yazma bittikten sonra iner. */
  await p.route('**/assets/giris-*.js', async (r) => {
    await c.google;
    await r.continue();
  });
  await p.getByRole('button', { name: 'Ayarlar' }).click();
  await expect(p.getByRole('button', { name: 'Google hazırlanıyor…' })).toBeVisible();
  await p.getByText('E-posta ve şifreyle gir').click();
  await p.getByLabel('E-posta', { exact: true }).fill('elif@example.com');
  await p.getByLabel('Şifre', { exact: true }).fill(SIFRE);
  birak();
  await expect(p.getByRole('button', { name: "Google'a bağlanılamadı" })).toBeVisible();
  await expect(p.getByLabel('E-posta', { exact: true })).toHaveValue('elif@example.com');
  await expect(p.getByLabel('Şifre', { exact: true })).toHaveValue(SIFRE);
  await expect(p.getByRole('button', { name: 'Yeniden dene' })).toBeVisible();
});
