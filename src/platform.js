/* Tarayıcıya özgü işler: dosya kaydetme/paylaşma, tema, ana ekrana kurulum. */
const LINKLI = true;
const kur = { ist: null };
async function dosya(ad, blob) {
  const fl = new File([blob], ad, { type: blob.type });
  if (navigator.canShare?.({ files: [fl] }) && matchMedia('(pointer:coarse)').matches) {
    try {
      await navigator.share({ files: [fl] });
    } catch {
      /* vazgeçti */
    }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = ad;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* Tema cihaza özeldir, eşitlenmez. */
const TEMA = 'pa-tema';
const temaOku = () => {
  try {
    const t = localStorage.getItem(TEMA);
    return t === 'light' || t === 'dark' ? t : '';
  } catch {
    return '';
  }
};
function temaUygula() {
  const t = temaOku();
  if (t) document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
}
function temaSec(t) {
  try {
    if (t) localStorage.setItem(TEMA, t);
    else localStorage.removeItem(TEMA);
  } catch {
    /* depolama kapalı */
  }
  temaUygula();
}
const temaBolumu = () =>
  `<h3 style="margin:26px 0 8px">Tema</h3><div class="seg gen" role="group" aria-label="Tema">${[
    ['', 'Sistem'],
    ['light', 'Açık'],
    ['dark', 'Koyu'],
  ]
    .map(([k, t]) => `<button data-a="tema" data-v="${k}" aria-pressed="${temaOku() === k}">${t}</button>`)
    .join('')}</div>`;

/* Ana ekrana kurulum: Android/Chrome olayı verir, iPhone'da elle eklenir. */
function kurulumBaslat() {
  temaUygula();
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    kur.ist = e;
  });
  if (/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone) kur.ist = {};
  if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
}

export { LINKLI, dosya, kur, kurulumBaslat, temaBolumu, temaSec };
