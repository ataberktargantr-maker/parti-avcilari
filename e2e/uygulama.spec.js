import { davetliEkle, expect, kucukler, ornek, pencere, sekme, tasma, test, yeni } from './ortak.js';

test("her ekran 360 px'e sığar, dokunma alanları en az 44 px", async ({ page }) => {
  await page.goto('/');
  expect(await tasma(page)).toBe(0);
  await ornek(page);
  for (const s of ['Parti', 'Liste', 'Alışveriş', 'Masraf', 'Gece']) {
    await sekme(page, s);
    expect(await tasma(page), s).toBe(0);
    expect(await kucukler(page), s).toEqual([]);
  }
  for (const s of ['Program', 'Çekiliş ve oyun', 'Şarkılar', 'Dönüş', 'Kapı']) {
    await page.locator('.chips').getByRole('button', { name: s, exact: true }).click();
    expect(await tasma(page), s).toBe(0);
    expect(await kucukler(page), s).toEqual([]);
  }
  await page.getByRole('button', { name: 'Ayarlar' }).click();
  await expect(page.getByRole('button', { name: 'Google ile gir' })).toBeEnabled();
  expect(await kucukler(page), 'Ayarlar').toEqual([]);
});

test('parti açılır, liste yapıştırılır, kayıt yenilemede kalır', async ({ page }) => {
  await page.goto('/');
  await yeni(page, 'Doğum günü', '<img src=x onerror=alert(1)>');
  await expect(page.locator('main img')).toHaveCount(0);
  await davetliEkle(page, 'Elif Kaya\nMert Demir +1\nAyşe Nur');
  await page.getByRole('button', { name: 'Listeyi yapıştır' }).click();
  await page.getByRole('textbox', { name: 'Liste' }).fill('1- Elif\n2- Mert +1\n3- Ayşe gelemiyorum\n4- Can Su (belki)');
  await pencere(page).getByRole('button', { name: 'Oku' }).click();
  await expect(page.getByText('1 kişi listede yoktu, eklenecek.')).toBeVisible();
  await page.getByRole('button', { name: 'Listeye işle' }).click();
  await expect(page.getByRole('heading', { name: '4 kişi geliyor' })).toBeVisible();
  await page.reload();
  await sekme(page, 'Liste');
  await expect(page.getByRole('heading', { name: '4 kişi geliyor' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Ayşe Nur durumu' }).getByRole('button', { name: 'Yok' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('masraf: gelenlere bölünür, bütün davetliler seçilebilir, ödeme geri alınır', async ({ page }) => {
  await page.goto('/');
  await yeni(page);
  await davetliEkle(page, 'Elif Kaya\nMert Demir');
  await page.getByRole('group', { name: 'Elif Kaya durumu' }).getByRole('button', { name: 'Var' }).click();
  await sekme(page, 'Masraf');
  await page.getByRole('button', { name: 'Masraf ekle' }).click();
  await page.getByLabel('Ne için?').fill('Market');
  await page.getByLabel('Tutar').fill('1.200');
  await pencere(page).getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByText(/2 kişi, ortalama 600/)).toBeVisible();
  await page.getByRole('button', { name: 'Bölüşme ayarı' }).click();
  await expect(page.getByLabel('Kimler ödesin?')).toHaveValue('gelen');
  await page.getByLabel('Kimler ödesin?').selectOption('davetli');
  await pencere(page).getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByText(/3 kişi, ortalama 400/)).toBeVisible();
  await page.getByRole('button', { name: 'Ödedi', exact: true }).first().click();
  await expect(page.getByRole('button', { name: 'Ödedi', exact: true })).toHaveCount(1);
  await page.getByRole('button', { name: 'Geri al' }).click();
  await expect(page.getByRole('button', { name: 'Ödedi', exact: true })).toHaveCount(2);
});

test('son cevap günü parti günüyle birlikte kayar ve mesaja girer', async ({ page }) => {
  await page.goto('/');
  await yeni(page);
  const oku = () => page.evaluate(() => JSON.parse(localStorage.getItem('pa1')).parties[0]);
  const once = await oku();
  await page.getByRole('button', { name: 'Düzenle' }).click();
  const g = new Date(once.date + 'T12:00');
  g.setDate(g.getDate() + 7);
  await page.getByLabel('Tarih').fill(g.toLocaleDateString('sv-SE'));
  await pencere(page).getByRole('button', { name: 'Kaydet' }).click();
  const sonra = await oku();
  expect((new Date(sonra.lcv) - new Date(once.lcv)) / 864e5).toBe(7);
  await page.getByRole('button', { name: 'Davet', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Mesaj metni' })).toHaveValue(/Son cevap günü: /);
  await expect(page.getByRole('link', { name: "WhatsApp'ta aç" })).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
});

test('davet linki: misafir cevaplar, cevap listeye yapıştırılır; linkte IBAN ve telefon yok', async ({ page, context }) => {
  await page.goto('/');
  await yeni(page);
  await page.getByRole('button', { name: 'Ayarlar' }).click();
  await page.getByLabel('IBAN').fill('TR00 1111');
  await page.getByLabel(/^Telefonun/).fill('0555 000 00 00');
  await pencere(page).getByRole('button', { name: 'Kaydet' }).click();
  await page.getByRole('button', { name: 'Davet linki' }).click();
  const link = await page.getByRole('textbox', { name: 'Davet linki' }).inputValue();
  const veri = Buffer.from(link.split('#davet=')[1], 'base64url').toString();
  expect(veri).not.toMatch(/TR00|0555/);
  const m = await context.newPage();
  await m.goto(link);
  await expect(m.getByRole('heading', { name: 'Geliyor musun?' })).toBeVisible();
  await expect(m.getByRole('navigation')).toBeHidden();
  await m.getByLabel('Adın soyadın').fill('Derya Su');
  await m.getByLabel('Yanında kaç kişi var?').selectOption('1');
  await m.locator('#cw').evaluate((a) => a.addEventListener('click', (e) => e.preventDefault()));
  await m.locator('#cw').click();
  const cevap = new URL(await m.locator('#cw').getAttribute('href')).searchParams.get('text');
  expect(cevap).toBe('LCV · Derya Su · Geliyor · +1');
  await m.close();
  await pencere(page).getByRole('button', { name: 'Kapat' }).click();
  await sekme(page, 'Liste');
  await page.getByRole('button', { name: 'Listeyi yapıştır' }).click();
  await page.getByRole('textbox', { name: 'Liste' }).fill(cevap);
  await pencere(page).getByRole('button', { name: 'Oku' }).click();
  await page.getByRole('button', { name: 'Listeye işle' }).click();
  await expect(page.getByRole('heading', { name: '3 kişi geliyor' })).toBeVisible();
});

test('çekilişte kimse kendini çekmez, davetiye görseli çizilir', async ({ page }) => {
  await ornek(page);
  await sekme(page, 'Gece');
  await page.getByRole('button', { name: 'Çekiliş ve oyun' }).click();
  await page.getByRole('button', { name: /kişiyle çek/ }).click();
  const m = await page.evaluate(() => JSON.parse(localStorage.getItem('pa1')).parties[0].draw.m);
  expect(Object.entries(m).every(([a, b]) => a !== b)).toBe(true);
  expect(new Set(Object.values(m)).size).toBe(Object.keys(m).length);
  await sekme(page, 'Parti');
  await page.getByRole('button', { name: 'Davetiye görseli' }).click();
  await expect(page.locator('#afis')).toHaveJSProperty('naturalWidth', 1080);
});

test('kapıda gelen işaretlenir, listede olmayan eklenir', async ({ page }) => {
  await ornek(page);
  await sekme(page, 'Gece');
  await expect(page.getByRole('heading', { name: '0/12 kişi içeride' })).toBeVisible();
  await page.getByRole('button', { name: /^Elif Kaya/ }).click();
  await expect(page.getByRole('heading', { name: '2/12 kişi içeride' })).toBeVisible();
  await page.getByRole('button', { name: 'Listede olmayan biri geldi' }).click();
  await page.getByLabel(/İsimler/).fill('Sürpriz Konuk');
  await page.getByRole('button', { name: 'Ekle ve içeri al' }).click();
  await expect(page.getByRole('heading', { name: '3/13 kişi içeride' })).toBeVisible();
});

test('yedek alınır ve boş cihaza yüklenir', async ({ page, browser }) => {
  await page.goto('/');
  await yeni(page, 'Mangal', 'Sahil');
  await page.getByRole('button', { name: 'Ayarlar' }).click();
  await page.getByRole('button', { name: 'Yedek al ya da yükle' }).click();
  const yedek = await page.evaluate(() => {
    const j = JSON.parse(localStorage.getItem('pa1'));
    return JSON.stringify({ pa: 1, settings: j.settings, parties: j.parties });
  });
  const c = await browser.newContext({ baseURL: 'http://localhost:4174', locale: 'tr-TR' });
  const b = await c.newPage();
  await b.goto('/');
  await b.getByRole('button', { name: 'Ayarlar' }).click();
  await b.getByRole('button', { name: 'Yedek al ya da yükle' }).click();
  await b.getByLabel('ya da metni yapıştır').fill(yedek);
  await b.getByRole('button', { name: 'Yükle' }).click();
  await expect(b.getByRole('heading', { level: 1 })).toHaveText('Mangal');
  await c.close();
});

test('tema seçimi kalır', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ayarlar' }).click();
  await page.getByRole('group', { name: 'Tema' }).getByRole('button', { name: 'Koyu' }).click();
  await page.reload();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(23, 17, 31)');
});

test('kurulduktan sonra internetsiz açılır', async ({ page, context }) => {
  await page.goto('/');
  await yeni(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ev partisi');
  expect(await page.evaluate(async () => (await document.fonts.load('800 20px Fig', 'İığşç')).length)).toBeGreaterThan(0);
  await davetliEkle(page, 'Elif Kaya');
  await expect(page.getByRole('group', { name: 'Elif Kaya durumu' })).toBeVisible();
});
